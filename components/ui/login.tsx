import A11yDialog from "a11y-dialog";
import { signIn } from "next-auth/react";
import { FunctionComponent, useEffect } from "react";

export const Login: FunctionComponent = () => {
  useEffect(() => {
    const dialogEl = document.getElementById("login-dialog") as HTMLElement;
    const dialog = new A11yDialog(dialogEl);

    const unsubscribe = window.bus.subscribe("login:show", () => {
      dialog.show();
    });
    return unsubscribe;
  }, []);

  return (
    <div
      className="flex fixed top-0 bottom-0 left-0 right-0 z-20 dialog-container"
      id="login-dialog"
      aria-hidden="true"
      aria-labelledby="login-dialog-title"
      aria-describedby="login-dialog-description"
    >
      <div
        className="fixed top-0 left-0 bottom-0 right-0 bg-cs-surface/90 animate-fade-in"
        data-a11y-dialog-hide
      ></div>
      <div
        className="bg-cs-raised animate-fade-in relative w-96 m-auto p-4"
        role="document"
      >
        <button
          data-a11y-dialog-hide
          className="absolute top-1 right-3 font-bold text-2xl"
          aria-label="Close this dialog window"
        >
          &times;
        </button>

        <h3 id="login-dialog-title" className="text-xl font-bold text-center">
          Login/Signup
        </h3>

        <p id="login-dialog-description" className="text-center">
          Sign in or create an account to continue
        </p>
        <div className="pt-4 flex justify-center items-center flex-col">
          <button
            className="bg-primary font-semibold text-white text-base py-2 px-4 rounded hover:opacity-80 inline-flex items-center justify-center"
            onClick={() => signIn()}
          >
            Sign In / Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};
