import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";
class Boundary extends React.Component<{ children: React.ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() {
    return this.state.bad
      ? <main style={{ padding: "4rem 1.5rem", font: "1rem system-ui" }}><h1>Something went wrong</h1><p>Please refresh the page. If it keeps happening, message me and I’ll fix it.</p></main>
      : this.props.children;
  }
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode><Boundary><BrowserRouter><App /></BrowserRouter></Boundary></React.StrictMode>
);
