import Header from '../header';

export const metadata = {
  title: 'Uniform guide · Hexagon transitions',
};

export default function Guide() {
  return (
    <>
      <Header guide />
      <main>
        <h1>Uniform’s same-origin guide</h1>
        <p>Did the browser supply a native view transition? <native-transition-status id="native">Event unavailable</native-transition-status></p>
        <a href="/">Return to the source</a>
      </main>
    </>
  );
}
