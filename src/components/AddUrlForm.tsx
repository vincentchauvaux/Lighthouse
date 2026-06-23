"use client";

import { FormEvent, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_SITES } from "@/lib/pagespeed";

interface AddUrlFormProps {
  onAdd: (url: string) => void;
  siteCount: number;
}

export function AddUrlForm({ onAdd, siteCount }: AddUrlFormProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      onAdd(url);
      setUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'ajout.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-2 sm:flex-row">
      <div className="flex-1">
        <Input
          type="text"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={siteCount >= MAX_SITES}
        />
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
      <Button type="submit" disabled={!url.trim() || siteCount >= MAX_SITES}>
        <Plus className="h-4 w-4" />
        Ajouter
      </Button>
    </form>
  );
}
