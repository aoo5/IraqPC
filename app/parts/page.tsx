"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Part = {
  id: string;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
  brand: string | null;
};

export default function PartsPage() {
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchParts = async () => {
      const { data, error } = await supabase
        .from("parts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.log(error);
        alert(error.message);
        setLoading(false);
        return;
      }

      setParts(data || []);
      setLoading(false);
    };

    fetchParts();
  }, []);

  const filteredParts = parts.filter((part) =>
    part.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        جاري تحميل القطع...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white p-6">

      <div className="max-w-7xl mx-auto">

        <div className="flex items-center justify-between mb-8">

          <div>
            <h1 className="text-4xl font-bold">
              قطع الـ PC
            </h1>

            <p className="text-zinc-400 mt-2">
              جميع القطع والأسعار المتوفرة
            </p>
          </div>

        </div>

        <input
          type="text"
          placeholder="ابحث عن قطعة..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-2xl mb-8 outline-none focus:border-green-500"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

          {filteredParts.map((part) => (

            <div
              key={part.id}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-green-500 transition"
            >

              {part.image_url && (

                <img
                  src={part.image_url}
                  alt={part.name}
                  className="w-full h-52 object-cover"
                />

              )}

              <div className="p-5">

                <div className="flex items-center justify-between mb-3">

                  <span className="text-xs bg-zinc-800 px-3 py-1 rounded-full text-zinc-300">
                    {part.category}
                  </span>

                  <span className="text-xs text-zinc-500">
                    {part.brand}
                  </span>

                </div>

                <h2 className="text-xl font-bold mb-2">
                  {part.name}
                </h2>

                <p className="text-green-400 font-bold text-lg">
                  {part.price.toLocaleString()} IQD
                </p>

              </div>

            </div>

          ))}

        </div>

      </div>

    </main>
  );
}