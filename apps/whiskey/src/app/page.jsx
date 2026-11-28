import Logo from "logo";

export default function Home() {
  return (
    <>
      <header>
        <div className="masthead">
          <Logo />
          <span>Whiskey</span>
        </div>
      </header>
      <main>
        <ul>
          <li>
            <a href="https://uniform.localhost/">Uniform</a>
          </li>
          <li>
            <a href="https://victor.localhost/">Victor</a>
          </li>
          <li>
            <a>Whiskey</a>
          </li>
        </ul>
      </main>
    </>
  );
}
