import { useSelector } from "react-redux";
import type { RootState } from "../store";

export default function Home() {
  const user = useSelector((state: RootState) => state.user.currentUser);
  console.log(user)
  return user ? (
    <div>
      <h1>Welcome, {user.full_name}</h1>
    </div>
  ) : (
    <p>No user logged in</p>
  );
}
