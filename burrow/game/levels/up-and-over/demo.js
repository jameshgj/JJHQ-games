// One build, given a little way back from the gap. The band follows the steps over.
// Each entry is used once, on the first living lemming that matches `when`.


export default [
  {key: 'build', job: 'build', when: (b) => b.state === 'walk' && b.dir > 0 && b.y > 550 && b.y < 565 && b.x >= 184 && b.x < 200}
];
