import "../src/globals.css";
import { Footer } from "@/components/Layout/Footer";
import { Header } from "@/components/Layout/Header";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Floating stars decoration layer */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            radial-gradient(1px 1px at 10% 15%, rgba(201,168,76,0.15), transparent),
            radial-gradient(1px 1px at 25% 35%, rgba(201,168,76,0.1), transparent),
            radial-gradient(1.5px 1.5px at 40% 8%, rgba(201,168,76,0.12), transparent),
            radial-gradient(1px 1px at 55% 50%, rgba(201,168,76,0.08), transparent),
            radial-gradient(1px 1px at 70% 25%, rgba(201,168,76,0.14), transparent),
            radial-gradient(1.5px 1.5px at 85% 60%, rgba(201,168,76,0.1), transparent),
            radial-gradient(1px 1px at 15% 70%, rgba(201,168,76,0.1), transparent),
            radial-gradient(1px 1px at 90% 85%, rgba(201,168,76,0.12), transparent),
            radial-gradient(1.5px 1.5px at 5% 45%, rgba(201,168,76,0.08), transparent),
            radial-gradient(1px 1px at 60% 75%, rgba(201,168,76,0.1), transparent),
            radial-gradient(1px 1px at 35% 90%, rgba(201,168,76,0.12), transparent),
            radial-gradient(1px 1px at 78% 42%, rgba(201,168,76,0.09), transparent),
            radial-gradient(1.5px 1.5px at 50% 30%, rgba(201,168,76,0.07), transparent),
            radial-gradient(1px 1px at 95% 10%, rgba(201,168,76,0.11), transparent)
          `,
        }}
      />

      {/* Main content layer */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Masthead — wizarding chronicle */}
        <Header/>

        <main className="flex-1">
          <div className="container-wide py-12">
            {children}
          </div>
        </main>

       <Footer/>
      </div>
    </div>
  );
}
