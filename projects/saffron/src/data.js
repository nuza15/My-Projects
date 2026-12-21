// q is the amount for `serves` people. Steps with `min` get a built-in timer in cook mode.
// art: the dish illustration (see Dish.jsx): kind plus colours.
export const RECIPES = [
  {
    id: 'khachapuri', title: 'Adjarian khachapuri', blurb: 'Boat-shaped cheese bread with an egg and butter stirred in at the table.',
    meal: 'Dinner', diet: 'Vegetarian', time: 55, level: 'Medium', serves: 2, origin: 'Georgia',
    art: { kind: 'boat', a: '#e9a74a', b: '#fff3c4', c: '#f3b61f' },
    ing: [[300, 'g', 'flour'], [160, 'ml', 'warm milk'], [7, 'g', 'dry yeast'], [1, 'tsp', 'sugar'], [250, 'g', 'sulguni cheese'], [150, 'g', 'imeruli cheese'], [2, '', 'eggs'], [40, 'g', 'butter']],
    steps: [
      { t: 'Mix the milk, yeast and sugar. Wait until it foams, then knead in the flour and a pinch of salt.' },
      { t: 'Cover and let the dough rise somewhere warm.', min: 30 },
      { t: 'Grate both cheeses and mix with a splash of water until spreadable.' },
      { t: 'Roll the dough into two ovals, fold the long edges over, pinch the ends into boats and fill with cheese.' },
      { t: 'Bake at 230°C until golden.', min: 12 },
      { t: 'Make a well, crack in an egg and bake briefly so the white just sets.', min: 2 },
      { t: 'Add a knob of butter and stir it all together at the table.' },
    ],
  },
  {
    id: 'lobio', title: 'Lobio in a clay pot', blurb: 'Slow-cooked red beans with coriander, garlic and blue fenugreek.',
    meal: 'Lunch', diet: 'Vegan', time: 70, level: 'Easy', serves: 4, origin: 'Georgia',
    art: { kind: 'pot', a: '#8c3b2e', b: '#b5513d', c: '#4f8a3b' },
    ing: [[400, 'g', 'dried red beans, soaked'], [2, '', 'onions'], [4, 'cloves', 'garlic'], [1, 'tsp', 'blue fenugreek'], [1, 'tsp', 'ground coriander'], [1, 'bunch', 'fresh coriander'], [2, 'tbsp', 'sunflower oil']],
    steps: [
      { t: 'Cover the soaked beans with fresh water and simmer until soft.', min: 50 },
      { t: 'Meanwhile fry the onions in oil until golden.', min: 10 },
      { t: 'Crush a third of the beans, then stir in the onions, garlic and spices.' },
      { t: 'Simmer together so the flavours meet.', min: 8 },
      { t: 'Finish with lots of chopped coriander and serve with mchadi or pickles.' },
    ],
  },
  {
    id: 'badrijani', title: 'Badrijani nigvzit', blurb: 'Fried eggplant rolls with a garlicky walnut paste and pomegranate.',
    meal: 'Lunch', diet: 'Vegan', time: 40, level: 'Medium', serves: 4, origin: 'Georgia',
    art: { kind: 'rolls', a: '#5b2a5e', b: '#e8d5b0', c: '#c81d3a' },
    ing: [[2, '', 'large eggplants'], [200, 'g', 'walnuts'], [3, 'cloves', 'garlic'], [1, 'tsp', 'khmeli suneli'], [1, 'tbsp', 'white wine vinegar'], [0.5, 'cup', 'pomegranate seeds'], [3, 'tbsp', 'oil']],
    steps: [
      { t: 'Slice the eggplants lengthwise, salt them and leave to sweat.', min: 15 },
      { t: 'Pat dry and fry in batches until soft and golden.', min: 10 },
      { t: 'Blend walnuts, garlic, spices, vinegar and a little water into a thick paste.' },
      { t: 'Spread the paste on each slice and roll up.' },
      { t: 'Scatter pomegranate seeds on top and chill before serving.' },
    ],
  },
  {
    id: 'shakshuka', title: 'Smoky shakshuka', blurb: 'Eggs poached in a peppery tomato sauce. One pan, lots of bread.',
    meal: 'Breakfast', diet: 'Vegetarian', time: 30, level: 'Easy', serves: 2, origin: 'North Africa',
    art: { kind: 'pan', a: '#d9381e', b: '#fff6e0', c: '#f3b61f' },
    ing: [[1, '', 'onion'], [1, '', 'red pepper'], [400, 'g', 'chopped tomatoes'], [1, 'tsp', 'smoked paprika'], [1, 'tsp', 'cumin'], [4, '', 'eggs'], [50, 'g', 'feta']],
    steps: [
      { t: 'Soften the onion and pepper in olive oil.', min: 8 },
      { t: 'Add the spices, then the tomatoes, and simmer until thick.', min: 10 },
      { t: 'Make four wells and crack in the eggs. Cover and cook until the whites set.', min: 6 },
      { t: 'Crumble over the feta and serve straight from the pan.' },
    ],
  },
  {
    id: 'lemon-pasta', title: 'Lemon butter pasta', blurb: 'Bright, glossy and done in the time it takes the pasta to boil.',
    meal: 'Dinner', diet: 'Vegetarian', time: 20, level: 'Easy', serves: 2, origin: 'Italy',
    art: { kind: 'pasta', a: '#f2d27a', b: '#fff8e1', c: '#5a8f3c' },
    ing: [[200, 'g', 'spaghetti'], [40, 'g', 'butter'], [1, '', 'lemon'], [50, 'g', 'parmesan'], [1, 'handful', 'basil'], [0.5, 'tsp', 'black pepper']],
    steps: [
      { t: 'Boil the pasta in well salted water.', min: 9 },
      { t: 'Melt the butter with the lemon zest in a wide pan.' },
      { t: 'Toss in the pasta with a ladle of cooking water, the lemon juice and parmesan until glossy.' },
      { t: 'Finish with basil and lots of pepper.' },
    ],
  },
  {
    id: 'curry', title: 'Chickpea coconut curry', blurb: 'Creamy, gently spiced and even better the next day.',
    meal: 'Dinner', diet: 'Vegan', time: 35, level: 'Easy', serves: 4, origin: 'India',
    art: { kind: 'bowl', a: '#e8a33d', b: '#fff3d6', c: '#3f7d4e' },
    ing: [[2, 'cans', 'chickpeas'], [400, 'ml', 'coconut milk'], [1, '', 'onion'], [2, 'tbsp', 'curry paste'], [200, 'g', 'spinach'], [1, '', 'lime'], [300, 'g', 'basmati rice']],
    steps: [
      { t: 'Start the rice.', min: 15 },
      { t: 'Fry the onion until soft, then the curry paste until fragrant.', min: 6 },
      { t: 'Add chickpeas and coconut milk and simmer.', min: 10 },
      { t: 'Stir in the spinach until wilted and finish with lime.' },
    ],
  },
  {
    id: 'pancakes', title: 'Fluffy banana pancakes', blurb: 'Weekend stacks with caramelised banana and maple.',
    meal: 'Breakfast', diet: 'Vegetarian', time: 25, level: 'Easy', serves: 2, origin: 'Anywhere',
    art: { kind: 'stack', a: '#e0a458', b: '#f7d9a8', c: '#7a3e1d' },
    ing: [[150, 'g', 'flour'], [1, 'tsp', 'baking powder'], [1, '', 'ripe banana'], [1, '', 'egg'], [180, 'ml', 'milk'], [2, 'tbsp', 'maple syrup']],
    steps: [
      { t: 'Mash the banana, whisk in the egg and milk, then fold in the flour and baking powder.' },
      { t: 'Rest the batter.', min: 5 },
      { t: 'Cook small ladlefuls in a buttered pan until bubbles appear, then flip.', min: 3 },
      { t: 'Stack high and pour over the maple.' },
    ],
  },
  {
    id: 'crumble', title: 'Berry crumble', blurb: 'Jammy berries under a buttery oat crunch.',
    meal: 'Dessert', diet: 'Vegetarian', time: 45, level: 'Easy', serves: 6, origin: 'Britain',
    art: { kind: 'dish', a: '#8e1f4a', b: '#e6c58f', c: '#4b2a6e' },
    ing: [[500, 'g', 'mixed berries'], [2, 'tbsp', 'sugar'], [120, 'g', 'flour'], [80, 'g', 'oats'], [100, 'g', 'cold butter'], [70, 'g', 'brown sugar']],
    steps: [
      { t: 'Toss the berries with sugar in a baking dish.' },
      { t: 'Rub the butter into the flour, oats and brown sugar until it looks like rough crumbs.' },
      { t: 'Scatter over the fruit and bake at 190°C until bubbling.', min: 30 },
      { t: 'Cool for a few minutes and serve with yoghurt or ice cream.', min: 5 },
    ],
  },
  {
    id: 'salad', title: 'Tomato and peach salad', blurb: 'Summer on a plate: sweet, salty and a little sharp.',
    meal: 'Lunch', diet: 'Vegan', time: 10, level: 'Easy', serves: 2, origin: 'Anywhere',
    art: { kind: 'plate', a: '#e4572e', b: '#f6a85a', c: '#5a8f3c' },
    ing: [[3, '', 'ripe tomatoes'], [2, '', 'peaches'], [0.5, '', 'red onion'], [2, 'tbsp', 'olive oil'], [1, 'tbsp', 'red wine vinegar'], [1, 'handful', 'mint']],
    steps: [
      { t: 'Slice the tomatoes and peaches into wedges and the onion very thinly.' },
      { t: 'Season with salt and let it sit so the juices come out.', min: 5 },
      { t: 'Dress with oil and vinegar and tear over the mint.' },
    ],
  },
  {
    id: 'risotto', title: 'Wild mushroom risotto', blurb: 'Slow stirring, big flavour. A cosy one for cold nights.',
    meal: 'Dinner', diet: 'Vegetarian', time: 45, level: 'Medium', serves: 4, origin: 'Italy',
    art: { kind: 'bowl', a: '#b08d5b', b: '#f4ead2', c: '#6b4f2d' },
    ing: [[300, 'g', 'arborio rice'], [300, 'g', 'mixed mushrooms'], [1, 'l', 'hot vegetable stock'], [1, '', 'shallot'], [100, 'ml', 'white wine'], [50, 'g', 'parmesan'], [30, 'g', 'butter']],
    steps: [
      { t: 'Fry the mushrooms hard until browned, then set aside.', min: 6 },
      { t: 'Soften the shallot, toast the rice, then add the wine.', min: 4 },
      { t: 'Add stock a ladle at a time, stirring, until creamy and just tender.', min: 18 },
      { t: 'Beat in butter and parmesan, fold through the mushrooms and rest.', min: 2 },
    ],
  },
]

export const MEALS = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Dessert']
