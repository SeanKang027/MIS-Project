export function pixelBtn(bg, shadow, pressed = false) {
  return {
    backgroundColor: bg,
    border: '4px solid rgba(0,0,0,0.35)',
    boxShadow: pressed ? `0 2px 0 ${shadow}` : `0 8px 0 ${shadow}`,
    transform: pressed ? 'translateY(6px)' : 'translateY(0)',
    borderRadius: '4px',
    transition: 'transform 0.08s, box-shadow 0.08s',
    cursor: pressed ? 'default' : 'pointer',
    fontFamily: 'monospace',
    color: '#fff',
    fontWeight: 'bold',
  };
}
