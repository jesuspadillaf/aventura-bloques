// Asientos del mundo (bancas, pufs): cada mundo los registra al construirse y main.js los vuelve "✋ Sentarse".
export const SEATS = [];
/** x,z = dónde queda sentada; y = altura del asiento; facing = hacia dónde mira; ex,ez = dónde se pone al levantarse. */
export function addSeat(x, z, y, facing, ex, ez) { SEATS.push({ x, z, y, facing, ex, ez }); }
