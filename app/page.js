import Timer from "../components/Timer";

export default function Home() {
  return (
    <main style={{ padding: "2rem", textAlign: "center" }}>
      <h1>ポモドーロ植物園</h1>
      <Timer />
    </main>
  );
}