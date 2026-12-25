// Small multinomial Naive Bayes model. Train once at startup on synthetic examples.
// No requests, user text or training data leave the process.
const examples = {
  road_damage: [
    "Pothole cracked road asphalt needs resurfacing",
    "Deep potholes damaged pavement road surface",
    "Uneven footpath broken sidewalk loose paving stones",
    "Cracks in the asphalt near a speed breaker",
  ],
  street_light: [
    "Street light flickering at night streetlamp",
    "Streetlight not working dark street at night",
    "Streetlights broken lamp post bulb out",
    "Dark lane lights out after sunset street light",
  ],
  water_leakage: [
    "Water leaking pipe burst water main",
    "Leaking pipeline water supply leak",
    "Tap dripping drinking water low pressure",
    "Burst pipe water pouring onto street",
  ],
  drainage: [
    "Drain blocked sewage overflowing sewer",
    "Drainage waterlogging street flooded after rain",
    "Open manhole missing cover drain",
    "Clogged drains sewage water flooding street",
  ],
  garbage: [
    "Uncollected trash garbage bags waste collection",
    "Rubbish piling up garbage overflowing bins",
    "Missed collection bin full litter",
    "Illegal dumping waste plastic dumped",
  ],
  electricity: [
    "Exposed live wire sparking electric pole",
    "Electricity power outage transformer sparks",
    "Electrical cable hanging wires electric shock",
    "Power cut exposed wires dangling wire",
  ],
  traffic: [
    "Traffic signal lights stuck red crossing",
    "Illegal parking cars blocking traffic",
    "Traffic congestion jam intersection vehicles",
    "Traffic light signal junction pedestrian crossing",
  ],
  sanitation: [
    "Dirty public toilet sanitation hygiene",
    "Mosquito breeding stagnant water pests mosquitoes",
    "Unsanitary public toilets need cleaning",
    "Unhygienic restroom dirty washroom sanitation",
  ],
  public_property: [
    "Broken park bench public garden",
    "Playground swings damaged equipment",
    "Vandalism public property wall graffiti",
    "Broken benches park fence damaged playground",
  ],
};
const tokens = (text) => text.toLowerCase().match(/[a-z]{3,}/g) || [];
const vocabulary = new Set();
const model = Object.entries(examples).map(([category, samples]) => {
  const counts = new Map();
  const terms = samples.flatMap(tokens);
  for (const word of terms) {
    vocabulary.add(word);
    counts.set(word, (counts.get(word) || 0) + 1);
  }
  return { category, counts, total: terms.length };
});

function classify({ title, description }) {
  const terms = [...new Set(tokens(title + " " + description))].filter((word) =>
    vocabulary.has(word),
  );
  if (terms.length < 2) return null;
  const scores = model
    .map(({ category, counts, total }) => ({
      category,
      score: terms.reduce(
        (sum, word) =>
          sum +
          Math.log(((counts.get(word) || 0) + 1) / (total + vocabulary.size)),
        0,
      ),
      matches: terms.filter((word) => counts.has(word)).length,
    }))
    .sort((a, b) => b.score - a.score);
  const [first, second] = scores;
  return first.matches >= 2 && first.score - second.score > Math.log(2)
    ? first.category
    : null;
}
module.exports = classify;
