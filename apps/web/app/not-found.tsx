import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "../lib/content";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="main" className="container-x notfound">
      <div className="notfound-inner reg">
        <span className="reg-mark reg-tl" aria-hidden />
        <span className="reg-mark reg-tr" aria-hidden />
        <span className="reg-mark reg-bl" aria-hidden />
        <span className="reg-mark reg-br" aria-hidden />
        <p className="kicker">{notFound.kicker}</p>
        <h1>{notFound.heading}</h1>
        <p className="lead">{notFound.body}</p>
        <Link href="/" className="btn btn-primary">
          <span aria-hidden>←</span> {notFound.homeLabel}
        </Link>
      </div>
    </main>
  );
}
