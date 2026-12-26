import { useEffect, useMemo, useRef, useState } from 'react';
import { alphabet, Style, STYLES } from './glyphs';
import { encode, textAlphabet } from './unicode';
import { drawKey, drawMessage, Surface, SURFACES } from './draw';

export default function App() {
  const [text, setText] = useState('The door opens at dusk');
  const [seed, setSeed] = useState('ironhold');
  const [style, setStyle] = useState<Style>('dwarvish');
  const [surface, setSurface] = useState<Surface>('parchment');
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const glyphs = useMemo(() => alphabet(seed, style), [seed, style]);

  const letters = useMemo(() => textAlphabet(seed, style), [seed, style]);
  const encoded = encode(text, letters);
  const textKey = [...letters].map(([l, g]) => `${l.toUpperCase()} = ${g}`).join('\n');

  const copyText = async (value: string, done: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(done);
    } catch {
      setStatus('This browser could not copy. Select the text and copy it yourself.');
    }
  };

  useEffect(() => {
    if (showKey) drawKey(canvas.current!, glyphs, surface);
    else drawMessage(canvas.current!, text, glyphs, surface);
    setStatus('');
  }, [text, glyphs, surface, showKey]);

  const toBlob = () => new Promise<Blob>((ok, fail) =>
    canvas.current!.toBlob((b) => (b ? ok(b) : fail(new Error('empty')))));

  const copy = async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': toBlob() })]);
      setStatus('Copied. Paste it into Discord.');
    } catch {
      setStatus('This browser could not copy the image. Use Download PNG instead.');
    }
  };

  const download = async () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await toBlob());
    a.download = `${style}-${showKey ? 'key' : 'message'}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <main>
      <h1>Script Forge</h1>
      <canvas ref={canvas} role="img" aria-label={showKey ? 'Alphabet key' : `Encoded message: ${text}`} />
      <div className="actions">
        <button onClick={copy}>Copy image</button>
        <button onClick={download}>Download PNG</button>
        <label className="check"><input type="checkbox" checked={showKey} onChange={(e) => setShowKey(e.target.checked)} /> Show alphabet key</label>
      </div>
      <p aria-live="polite">{status}</p>
      <label>Message<textarea rows={3} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <label>Discord text<textarea rows={3} readOnly value={encoded} /></label>
      <div className="actions">
        <button onClick={() => copyText(encoded, 'Text copied. Paste it into Discord.')}>Copy text</button>
        <button onClick={() => copyText(textKey, 'Text key copied.')}>Copy text key</button>
      </div>
      <div className="row">
        <label>Script
          <select value={style} onChange={(e) => setStyle(e.target.value as Style)}>
            {Object.entries(STYLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>Surface
          <select value={surface} onChange={(e) => setSurface(e.target.value as Surface)}>
            {Object.keys(SURFACES).map((k) => <option key={k}>{k}</option>)}
          </select>
        </label>
        <label>Alphabet seed<input value={seed} onChange={(e) => setSeed(e.target.value)} /></label>
      </div>
    </main>
  );
}
