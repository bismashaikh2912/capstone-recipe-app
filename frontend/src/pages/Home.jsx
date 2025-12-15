import GoogleLoginButton from "../components/GoogleLoginButton";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-24">
      <h1 className="text-5xl font-extrabold text-gray-800 mb-4">
        Discover & Share
        <span className="text-orange-600"> Delicious Recipes</span>
      </h1>

      <p className="text-lg text-gray-600 max-w-xl mb-10">
        Create your own recipes, explore dishes from others, and manage everything securely with Google login.
      </p>

      <div className="w-80">
        <GoogleLoginButton />
      </div>
    </div>
  );
}
