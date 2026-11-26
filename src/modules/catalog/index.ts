/**
 * Public API of the `catalog` module: subjects, hierarchical categories and
 * topic navigation. Contains no medical content.
 */
export {
  catalogService,
  routes as catalogRoutes,
  type CatalogSearchResults,
  type CategoryDetail,
  type SubjectDetail,
  type TopicDetail,
} from "./application/catalog-service";
export type {
  AccessTier,
  CategoryNode,
  Crumb,
  PublicationState,
  SubjectSummary,
  TopicSummary,
} from "./domain/types";
export { searchQuerySchema, slugSchema } from "./schemas";
export { CategoryCard } from "./ui/category-card";
export { SubjectCard } from "./ui/subject-card";
export { TopicCard } from "./ui/topic-card";
