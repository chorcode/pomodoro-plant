import App from "@/components/App";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 py-6">
      <h1 className="mb-1 text-2xl font-bold text-emerald-800">
        ポモドーロ植物園
      </h1>
      <p className="mb-8 text-sm text-stone-500">
        集中をやりきって、植物を育てよう
      </p>
      <App />
    </main>
  );
}