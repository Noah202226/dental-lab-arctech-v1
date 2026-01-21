import { Navbar } from "@/app/components/layout/Navbar";
import { Hero } from "@/app/components/layout/Hero";
import { Login } from "@/app/components/layout/Login";
import { LoginModal } from "./components/layout/LoginModal";
import { AuthContainer } from "./AuthContainer";
import ToastContainer from "./ToastContainer";

export default function Home() {
  return (
    <>
      <main className="bg-background selection:bg-primary selection:text-background">
        <Navbar />
        <LoginModal />
        <Hero />
      </main>
    </>
  );
}
