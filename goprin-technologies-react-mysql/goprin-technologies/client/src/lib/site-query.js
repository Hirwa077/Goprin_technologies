import { queryOptions } from "@tanstack/react-query";
import { readSite } from "./api";

export const siteQuery = queryOptions({
  queryKey: ["public-site"],
  queryFn: readSite,
  staleTime: 30000,
});
