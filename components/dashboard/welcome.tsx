// components/dashboard/welcome.tsx
"use client";

import { useEffect, useState } from "react";
import { getGreetingName } from "@/app/dashboard/welcome-action";

export default function Welcome() {
  const [name, setName] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getGreetingName()
      .then(setName)
      .finally(() => setLoaded(true));
  }, []);

  return (
    <h1 className="font-serif-display text-3xl font-semibold text-pry-clr">
      {!loaded ? "\u00A0" : name ? `Welcome, ${name}` : "Welcome to ORIRAN"}
    </h1>
  );
}