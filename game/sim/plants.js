// TASK: the three v1 crops. days = mornings of good water until mature;
// need = daily drink; minMoist = wilt threshold at day end; value = coins.

const PLANTS = {
  radish: {
    id: 'radish', name: 'Radish', days: 2, need: 10, minMoist: 22, value: 6,
    seedCost: 0, color: '#e8f0e4', fruit: '#d84f3d', leaf: '#4d9b47',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', days: 3, need: 22, minMoist: 38, value: 10,
    seedCost: 0, color: '#bfe39a', fruit: '#8fce62', leaf: '#69b455',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', days: 4, need: 16, minMoist: 30, value: 16,
    seedCost: 0, color: '#f2e3b3', fruit: '#e2483a', leaf: '#3f7d38',
  },
};
const PLANT_ORDER = ['radish', 'lettuce', 'tomato'];
