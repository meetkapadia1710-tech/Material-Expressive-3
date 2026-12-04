export function sampleSpring(value: number, velocity: number, target: number, seconds: number, frequency: number) {
  const offset = value - target;
  const slope = velocity + frequency * offset;
  const decay = Math.exp(-frequency * seconds);
  return {
    value: target + (offset + slope * seconds) * decay,
    velocity: (velocity - frequency * slope * seconds) * decay,
  };
}

export function loopMix(phase: number) {
  return (1 - Math.cos(2 * Math.PI * phase)) / 2;
}
