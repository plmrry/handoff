import HandoffLink from "./handoff-link";
import Header from "./header";

const victorGuide = "https://victor.localhost/guide";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <ul>
          <li>
            <a>Uniform</a>
          </li>
          <li>
            <a href="https://victor.localhost/">Victor</a>
          </li>
          <li>
            <a href="https://whiskey.localhost/">Whiskey</a>
          </li>
        </ul>
      </main>
    </>
  );
}
