import asyncio
import json
from pathlib import Path
import edge_tts

MANIFEST = Path('/Users/federico/.gemini/antigravity/scratch/deutsch-studio-pro/scripts/phrases_manifest.json')
AUDIO_DIR = Path('/Users/federico/.gemini/antigravity/scratch/deutsch-studio-pro/audio')
VOICES = ['de-DE-TanjaNeural', 'de-DE-ConradNeural']
CONCURRENCY = 8

def pick_voice(key: str) -> str:
    return VOICES[int(key, 16) % len(VOICES)]

async def synth_one(sem, item):
    out_path = AUDIO_DIR / f"{item['key']}.mp3"
    if out_path.exists() and out_path.stat().st_size > 1000:
        return ('skipped', item['key'])
    voice = pick_voice(item['key'])
    for attempt in range(3):
        try:
            async with sem:
                comm = edge_tts.Communicate(item['text'], voice=voice)
                await comm.save(str(out_path))
            if out_path.exists() and out_path.stat().st_size > 1000:
                return ('ok', item['key'])
        except Exception as err:
            if attempt == 2:
                return ('fail', f"{item['key']}: {err}")
            await asyncio.sleep(0.8 * (attempt + 1))
    return ('fail', item['key'])

async def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    items = json.loads(MANIFEST.read_text(encoding='utf-8'))
    sem = asyncio.Semaphore(CONCURRENCY)
    results = await asyncio.gather(*(synth_one(sem, item) for item in items))
    ok = sum(1 for r in results if r[0] == 'ok')
    skipped = sum(1 for r in results if r[0] == 'skipped')
    fails = [r[1] for r in results if r[0] == 'fail']
    mp3s = list(AUDIO_DIR.glob('*.mp3'))
    total_mb = sum(p.stat().st_size for p in mp3s) / (1024 * 1024)
    print(f"Generated: {ok}, Skipped: {skipped}, Failed: {len(fails)} | Total MP3s: {len(mp3s)} ({total_mb:.2f} MB)")
    if fails:
        print("Failures:", fails[:10])
        raise SystemExit(1)

if __name__ == '__main__':
    asyncio.run(main())
