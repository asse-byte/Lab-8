import { Link } from "react-router-dom";

export default function About() {
  return (
    <section>
      <h1>About us</h1>
      <p>
        Link Shrinker turns long web addresses into short links that are easy to
        share in messages, slides and social posts.
      </p>
      <p>
        You can let the service pick a short name for you, or choose your own
        custom name so the link is easier to remember.
      </p>
      <p>
        This app was built for the CPIT-405 Internet Applications course at King
        Abdulaziz University using React, the useState hook and React Router.
      </p>
      <p>
        <Link to="/">Back to the shortener</Link>
      </p>
    </section>
  );
}
