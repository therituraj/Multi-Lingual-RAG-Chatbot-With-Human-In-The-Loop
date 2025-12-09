import api from "./../axios";

interface Credential {
  email: string;
  password: string;
  remember_me?: boolean;
}

interface User extends Credential{
    full_name: string;
}


export const getUsers = async () => {
  const res = await api.get("/users");
  return res.data;
};

export const signUp = async (user:User) => {
  const res = await api.post("/auth/signup", user);
  return res.data;
};

export const signin = async (credential:Credential) => {
  console.log("API signin called with:", credential);
  // send remember_me along with credentials so backend can set a longer cookie
  const res = await api.post("/auth/signin", credential);
  console.log("API signin response:", res.data);
  return res.data;
}

export const logout = async () => {
  await api.post("/auth/logout");
};