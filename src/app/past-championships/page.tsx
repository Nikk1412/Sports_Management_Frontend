"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function PastChampionships() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="mt-8">
      {loading ? (
        <div className="flex justify-center items-center min-h-[70vh]">
          <Loader2 className="animate-spin h-12 w-12 text-blue-600" />
        </div>
      ) : (
        <p className="text-center text-muted-foreground">
          No past championships exist yet...
        </p>
      )}
    </div>
  );
}
