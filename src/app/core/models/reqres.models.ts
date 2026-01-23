// user model type
export type ReqResUser = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string;
};

// paginated users response type
export type ReqResUsersPageResponse = {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: ReqResUser[];
  support?: { url: string; text: string };
};
// single-user response type
export type ReqResSingleUserResponse = {
  data: ReqResUser;
  support?: { url: string; text: string };
};
