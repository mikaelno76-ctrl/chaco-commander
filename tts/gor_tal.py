#!/usr/bin/env python3
"""Gör röster till Fälttåget med Gemini TTS.

Läser tts/manus.json (skapas av `node tts/exportera.js`) och skriver en ljudfil per
replik i ljud/tal/, plus ljud/tal/manifest.json som spelet läser. Repliker som redan har
en ljudfil med samma text, röst och stil hoppas över.

Två sätt:
  direkt  en förfrågan per replik via Interactions API. Bäst kvalitet, eftersom
          stilangivelsen följer med. Klart på några minuter.
  batch   alla repliker i ett batchjobb (generateContent), halva priset. Googles
          dokumentation lovar inte att TTS fungerar i batch, och stilangivelsen
          kan inte skickas med där. Om jobbet inte går att skapa, eller inte är klart
          inom --max-vanta minuter, avbryts det och resten görs direkt.

Kräver bara Python 3 (inga paket). ffmpeg används om det finns, för att göra mp3.
Nyckeln läses från miljövariabeln GEMINI_API_KEY.

Exempel:
  GEMINI_API_KEY=... python3 tts/gor_tal.py
  GEMINI_API_KEY=... python3 tts/gor_tal.py --endast resa_samtal_01,resa_samtal_02
  GEMINI_API_KEY=... python3 tts/gor_tal.py --satt batch
"""
import argparse, base64, hashlib, json, os, shutil, struct, subprocess, sys, time, urllib.error, urllib.request

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANUS = os.path.join(ROT, 'tts', 'manus.json')
UT = os.path.join(ROT, 'ljud', 'tal')
BAS = os.environ.get('GEMINI_BAS', 'https://generativelanguage.googleapis.com').rstrip('/')
NYCKEL = os.environ.get('GEMINI_API_KEY', '').strip()
LITE_UTAN_SV = 'flash-lite'   # Flash-Lite TTS kan inte svenska, de raderna görs med Flash


def logg(*a):
    print(*a, flush=True)


def anrop(metod, url, kropp=None, huvud=None, ra=False, forsok=5):
    """HTTP-anrop med omförsök vid 429 och 5xx. Returnerar (status, svarshuvud, data)."""
    h = {'x-goog-api-key': NYCKEL}
    if huvud:
        h.update(huvud)
    if kropp is not None and not isinstance(kropp, (bytes, bytearray)):
        kropp = json.dumps(kropp).encode('utf-8')
        h.setdefault('Content-Type', 'application/json')
    vanta = 4
    for f in range(forsok):
        req = urllib.request.Request(url, data=kropp, headers=h, method=metod)
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = r.read()
                return r.status, dict(r.headers), data if ra else (json.loads(data) if data else {})
        except urllib.error.HTTPError as e:
            data = e.read()
            if e.code in (429, 500, 502, 503, 504) and f < forsok - 1:
                logg('  servern svarade %d, försöker igen om %d s' % (e.code, vanta))
                time.sleep(vanta)
                vanta = min(vanta * 2, 90)
                continue
            try:
                fel = json.loads(data)
            except Exception:
                fel = {'text': data[:400].decode('utf-8', 'replace')}
            return e.code, dict(e.headers), fel
        except (urllib.error.URLError, TimeoutError) as e:
            if f < forsok - 1:
                logg('  nätverksfel (%s), försöker igen om %d s' % (e, vanta))
                time.sleep(vanta)
                vanta = min(vanta * 2, 90)
                continue
            return 0, {}, {'text': str(e)}
    return 0, {}, {'text': 'för många försök'}


def wav(pcm, hz=24000):
    """Lägger ett WAV-huvud runt rå PCM (16 bit, mono)."""
    return b'RIFF' + struct.pack('<I', 36 + len(pcm)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, hz, hz * 2, 2, 16) + b'data' + struct.pack('<I', len(pcm)) + pcm


def till_wav(b64, mime=''):
    data = base64.b64decode(b64)
    if data[:4] == b'RIFF':
        return data
    hz = 24000
    for del_ in (mime or '').split(';'):
        if del_.strip().startswith('rate='):
            try:
                hz = int(del_.split('=')[1])
            except ValueError:
                pass
    return wav(data, hz)


def modell_for(rad, modell):
    if rad['sprak'] == 'sv' and LITE_UTAN_SV in modell:
        return modell.replace('flash-lite-tts', 'flash-tts')
    return modell


def fingeravtryck(rad, modell):
    s = '|'.join([rad['text'], rad['rost'], rad.get('stil') or '', modell_for(rad, modell)])
    return hashlib.sha1(s.encode('utf-8')).hexdigest()[:12]


# ── Direkt: Interactions API, med generateContent som reserv ──
def direkt_en(rad, modell):
    m = modell_for(rad, modell)
    del_ = {'type': 'text', 'text': rad['text']}
    if rad.get('stil'):
        del_['annotations'] = [{'type': 'speech_metadata', 'style': rad['stil']}]
    kropp = {'model': m, 'input': [{'type': 'user_input', 'content': [del_]}],
             'response_format': {'type': 'audio'},
             'generation_config': {'speech_config': [{'voice': rad['rost']}]}}
    st, _, svar = anrop('POST', BAS + '/v1beta/interactions', kropp)
    if st == 200:
        ljud = None
        for steg in svar.get('steps') or []:
            if steg.get('type') == 'model_output':
                for c in steg.get('content') or []:
                    if c.get('type') == 'audio' and c.get('data'):
                        ljud = c
        if ljud is None and isinstance(svar.get('output_audio'), dict):
            ljud = svar['output_audio']
        if ljud:
            return till_wav(ljud['data'], ljud.get('mime_type') or ljud.get('mimeType') or '')
        return None, 'svaret innehöll inget ljud'
    if st not in (400, 404):
        return None, 'Interactions API svarade %d: %s' % (st, kort(svar))
    # reserv: generateContent (äldre sätt, stilen läggs som instruktion först i texten)
    st2, _, svar2 = anrop('POST', BAS + '/v1beta/models/%s:generateContent' % m, gc_kropp(rad, med_stil=True))
    if st2 == 200:
        return ljud_ur_gc(svar2) or (None, 'generateContent gav inget ljud')
    return None, 'Interactions %d, generateContent %d: %s' % (st, st2, kort(svar2))


def gc_kropp(rad, med_stil):
    text = rad['text']
    if med_stil and rad.get('stil'):
        text = 'Say %s: %s' % (rad['stil'], text)
    return {'contents': [{'role': 'user', 'parts': [{'text': text}]}],
            'generationConfig': {'responseModalities': ['AUDIO'],
                                 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': rad['rost']}}}}}


def ljud_ur_gc(svar):
    for k in svar.get('candidates') or []:
        for p in (k.get('content') or {}).get('parts') or []:
            d = p.get('inlineData') or p.get('inline_data')
            if d and d.get('data'):
                return till_wav(d['data'], d.get('mimeType') or d.get('mime_type') or '')
    return None


def kort(svar):
    if isinstance(svar, dict):
        f = svar.get('error')
        if isinstance(f, dict):
            return '%s %s' % (f.get('status', ''), f.get('message', ''))[:300]
        return json.dumps(svar)[:300]
    return str(svar)[:300]


# ── Batch ──
def hamta(d, *vagar):
    for v in vagar:
        x = d
        for k in v.split('.'):
            x = x.get(k) if isinstance(x, dict) else None
            if x is None:
                break
        if x:
            return x
    return None


def batch(rader, modell, max_vanta):
    """Returnerar {id: wavbytes} för de rader som blev klara. Resten görs direkt."""
    klara = {}
    grupper = {}
    for r in rader:
        grupper.setdefault(modell_for(r, modell), []).append(r)
    for m, grupp in grupper.items():
        logg('Batch med %s: %d repliker' % (m, len(grupp)))
        jsonl = '\n'.join(json.dumps({'key': r['id'], 'request': gc_kropp(r, med_stil=False)}, ensure_ascii=False) for r in grupp).encode('utf-8')
        st, h, svar = anrop('POST', BAS + '/upload/v1beta/files', {'file': {'display_name': 'falttag-tal'}}, {
            'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start',
            'X-Goog-Upload-Header-Content-Length': str(len(jsonl)), 'X-Goog-Upload-Header-Content-Type': 'application/jsonl'})
        url = {k.lower(): v for k, v in h.items()}.get('x-goog-upload-url')
        if st != 200 or not url:
            logg('  kunde inte börja ladda upp batchfilen (%d): %s' % (st, kort(svar)))
            continue
        st, _, svar = anrop('POST', url, jsonl, {'X-Goog-Upload-Command': 'upload, finalize', 'X-Goog-Upload-Offset': '0', 'Content-Type': 'application/jsonl'})
        fnamn = hamta(svar, 'file.name', 'name')
        if st != 200 or not fnamn:
            logg('  uppladdningen misslyckades (%d): %s' % (st, kort(svar)))
            continue
        st, _, svar = anrop('POST', BAS + '/v1beta/models/%s:batchGenerateContent' % m,
                            {'batch': {'display_name': 'falttag-tal', 'input_config': {'file_name': fnamn}}})
        jobb = hamta(svar, 'name', 'metadata.name')
        if st != 200 or not jobb:
            logg('  batchjobbet gick inte att skapa (%d): %s' % (st, kort(svar)))
            logg('  Det betyder oftast att modellen inte stöder batch. Resten görs direkt.')
            continue
        logg('  jobb %s skapat, väntar (högst %d min)' % (jobb, max_vanta))
        slut = time.time() + max_vanta * 60
        tillstand, svar = '', {}
        while time.time() < slut:
            time.sleep(20)
            st, _, svar = anrop('GET', BAS + '/v1beta/' + jobb)
            tillstand = str(hamta(svar, 'metadata.state', 'state') or '')
            logg('  läge: %s' % (tillstand or st))
            if any(x in tillstand for x in ('SUCCEEDED', 'FAILED', 'CANCELLED', 'EXPIRED')):
                break
        if 'SUCCEEDED' not in tillstand:
            if not any(x in tillstand for x in ('FAILED', 'CANCELLED', 'EXPIRED')):
                logg('  inte klart i tid, avbryter jobbet')
                anrop('POST', BAS + '/v1beta/' + jobb + ':cancel', {})
            continue
        rfil = hamta(svar, 'response.responsesFile', 'metadata.output.responsesFile', 'dest.fileName', 'output.responsesFile')
        inline = hamta(svar, 'response.inlinedResponses.inlinedResponses', 'dest.inlinedResponses')
        rader_ut = []
        if rfil:
            st, _, data = anrop('GET', BAS + '/download/v1beta/' + rfil + ':download?alt=media', ra=True)
            if st == 200:
                rader_ut = [json.loads(x) for x in data.decode('utf-8').splitlines() if x.strip()]
        elif isinstance(inline, list):
            rader_ut = inline
        for x in rader_ut:
            nyckel = x.get('key') or hamta(x, 'metadata.key')
            ljud = ljud_ur_gc(x.get('response') or {})
            if nyckel and ljud:
                klara[nyckel] = ljud
            elif nyckel:
                logg('  %s: inget ljud i batchsvaret (%s)' % (nyckel, kort(x.get('error') or x)))
        logg('  %d av %d klara i batchen' % (sum(1 for r in grupp if r['id'] in klara), len(grupp)))
    return klara


# ── Spara ──
def spara(rad, data, ffmpeg):
    os.makedirs(UT, exist_ok=True)
    w = os.path.join(UT, rad['id'] + '.wav')
    with open(w, 'wb') as f:
        f.write(data)
    sek = max(0, len(data) - 44) / 48000.0
    if ffmpeg:
        m = os.path.join(UT, rad['id'] + '.mp3')
        r = subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-i', w, '-ac', '1', '-b:a', '80k', m])
        if r.returncode == 0 and os.path.getsize(m) > 0:
            os.remove(w)
            return rad['id'] + '.mp3', sek
    return rad['id'] + '.wav', sek


def main():
    ap = argparse.ArgumentParser(description='Gör röster till Fälttåget med Gemini TTS')
    ap.add_argument('--satt', choices=['direkt', 'batch'], default='direkt')
    ap.add_argument('--modell', default='gemini-3.8-flash-tts')
    ap.add_argument('--endast', default='', help='kommaseparerade id, eller början på id följt av * (t.ex. resa_*)')
    ap.add_argument('--om-alla', action='store_true', help='gör om alla, även de som redan finns')
    ap.add_argument('--utan-utkast', action='store_true', help='hoppa över repliker märkta utkast')
    ap.add_argument('--max-vanta', type=int, default=50, help='minuter att vänta på batchen')
    a = ap.parse_args()
    if not NYCKEL:
        sys.exit('GEMINI_API_KEY saknas. Lägg nyckeln i miljövariabeln (på GitHub: en Actions-secret).')
    with open(MANUS, encoding='utf-8') as f:
        manus = json.load(f)
    mpath = os.path.join(UT, 'manifest.json')
    mani = {'rader': {}}
    if os.path.exists(mpath):
        with open(mpath, encoding='utf-8') as f:
            mani = json.load(f)
    filter_ = [x.strip() for x in a.endast.split(',') if x.strip()]

    def vald(r):
        if a.utan_utkast and r.get('utkast'):
            return False
        if not filter_:
            return True
        return any(r['id'] == x or (x.endswith('*') and r['id'].startswith(x[:-1])) for x in filter_)
    att_gora = []
    for r in manus['rader']:
        if not vald(r):
            continue
        fa = fingeravtryck(r, a.modell)
        gam = mani['rader'].get(r['id'])
        if not a.om_alla and gam and gam.get('hash') == fa and os.path.exists(os.path.join(UT, gam.get('fil', ''))):
            continue
        att_gora.append(r)
    logg('%d repliker att göra (%s, %s)' % (len(att_gora), a.satt, a.modell))
    if not att_gora:
        return 0
    ffmpeg = shutil.which('ffmpeg')
    if not ffmpeg:
        logg('ffmpeg finns inte, sparar wav i stället för mp3')
    klara = batch(att_gora, a.modell, a.max_vanta) if a.satt == 'batch' else {}
    fel = []
    for i, r in enumerate(att_gora):
        data = klara.get(r['id'])
        if data is None:
            logg('[%d/%d] %s (%s, %s)' % (i + 1, len(att_gora), r['id'], r['rost'], r['sprak']))
            svar = direkt_en(r, a.modell)
            if isinstance(svar, tuple):
                logg('  MISSLYCKADES: %s' % svar[1])
                fel.append(r['id'])
                continue
            data = svar
        fil, sek = spara(r, data, ffmpeg)
        gam = mani['rader'].get(r['id'])
        if gam and gam.get('fil') and gam['fil'] != fil and os.path.exists(os.path.join(UT, gam['fil'])):
            os.remove(os.path.join(UT, gam['fil']))
        mani['rader'][r['id']] = {'fil': fil, 'hash': fingeravtryck(r, a.modell), 'rost': r['rost'], 'sek': round(sek, 1),
                                  'satt': 'batch' if r['id'] in klara else 'direkt'}
        with open(mpath, 'w', encoding='utf-8') as f:
            json.dump(mani, f, ensure_ascii=False, indent=1, sort_keys=True)
    tot = sum(v.get('sek', 0) for v in mani['rader'].values())
    logg('Klart. %d nya, %d misslyckades. Totalt %d repliker med ljud, %.1f minuter.' % (len(att_gora) - len(fel), len(fel), len(mani['rader']), tot / 60))
    if fel:
        logg('Misslyckade: ' + ', '.join(fel))
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
