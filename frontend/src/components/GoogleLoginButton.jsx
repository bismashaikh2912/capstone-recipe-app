import { GoogleLogin } from "@react-oauth/google";
import { useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

export default function GoogleLoginButton() {
  const { dispatch } = useContext(AuthContext);

  return (
    <GoogleLogin
      onSuccess={async (credentialResponse) => {

        // try {
        //   const res = await axios.post(
        //     "/api/auth/google",
        //     {
        //       idToken: credentialResponse.credential,
        //     }
        //   );

        //   dispatch({
        //     type: "LOGIN",
        //     payload: {
        //       token: res.data.token,
        //       user: {
        //         email: res.data.email || "google-user",
        //         name: res.data.name || "Google User",
        //       },
        //     },
        //   });

          alert("Login successful");
        // } catch (err) {
        //   console.error(err);
        //   alert("Login failed");
        // }
      }}
      onError={() => alert("Google Login Failed")}
    />
  );
}
