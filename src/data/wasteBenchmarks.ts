export type WasteBenchmark = {
  stat: string;
  detail: string;
  source: string;
  sourceUrl: string;
};

export const wasteBenchmarks: WasteBenchmark[] = [
  {
    stat: '18 to 24 year olds',
    detail: 'are the age group most likely to waste food, more than any other adult age bracket.',
    source: 'Winsight Grocery Business, citing a national young-adult food waste study',
    sourceUrl: 'https://www.winsightgrocerybusiness.com/wellness/college-age-adults-most-are-most-likely-waste-food',
  },
  {
    stat: '26% of young adults',
    detail: 'report "high food waste," meaning they throw out 30% or more of the food they buy.',
    source: 'Food Waste among Young Adults: Behaviors, Barriers, and Opportunities for Intervention (PMC, 2025)',
    sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12538431/',
  },
  {
    stat: '112 lbs per student',
    detail: 'is wasted on average per school year in college dining halls alone.',
    source: 'Bon Appétit Management Co. / NRDC, "Toward Cleaner Plates" study',
    sourceUrl: 'https://www.bamco.com/press-releases/study-finds-college-students-waste-112-pounds-of-food-per-school-year/',
  },
];
