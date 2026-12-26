import api from "./client";

export async function signupUser(userData) {
  const { data } = await api.post("/users/signup", userData);
  return data;
}

export async function signinUser(credentials) {
  const { data } = await api.post("/users/signin", credentials);
  return data;
}

export async function getProfileData() {
  const { data } = await api.get("/users/profile-data");
  return data;
}

export async function changePassword(passwords) {
  const { data } = await api.patch("/users/change-password", passwords);
  return data;
}