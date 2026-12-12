import UserDataProvider from "./UserDataProvider";
import useAuth from "./useAuth";

// Gives every account its own saved list. The key makes React start fresh
// whenever someone logs in or out.
export default function UserDataBoundary({ children }) {
  const { user } = useAuth();
  return (
    <UserDataProvider key={user?.id ?? "guest"} userId={user?.id ?? null}>
      {children}
    </UserDataProvider>
  );
}
