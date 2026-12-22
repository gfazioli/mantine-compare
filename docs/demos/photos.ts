/** Photos served from `docs/public`. The deployed site lives under the name of the repository */
const BASE_PATH = process.env.NODE_ENV === 'production' ? '/mantine-compare' : '';

export const MOUNTAIN = `${BASE_PATH}/mountain.jpg`;
export const HEADPHONES = `${BASE_PATH}/headphones.jpg`;
