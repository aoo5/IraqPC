"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Part = {
  id: string;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
  socket: string | null;
  ram_type: string | null;
  wattage: number | null;
  brand: string | null;
};

export default function SpecsPage() {
  const [parts, setParts] = useState<Part[]>([]);
  const [platform, setPlatform] = useState("Intel");

  const [processor, setProcessor] = useState("");
  const [motherboard, setMotherboard] = useState("");
  const [gpu, setGpu] = useState("");
  const [memory, setMemory] = useState("");
  const [storageA, setStorageA] = useState("");
  const [storageB, setStorageB] = useState("");
  const [coolingSystem, setCoolingSystem] = useState("");
  const [casePart, setCasePart] = useState("");
  const [psu, setPsu] = useState("");
  const [monitor, setMonitor] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const fetchParts = async () => {
      const { data, error } = await supabase
        .from("parts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        alert(error.message);
        return;
      }

      setParts(data || []);
    };

    fetchParts();
  }, []);

  const cpus = parts.filter((part) => {
    if (part.category !== "CPU") return false;

    if (platform === "Intel") {
      return (
        part.name.toLowerCase().includes("intel") ||
        part.name.toLowerCase().includes("core") ||
        part.socket?.toLowerCase().includes("lga")
      );
    }

    return (
      part.name.toLowerCase().includes("ryzen") ||
      part.name.toLowerCase().includes("amd") ||
      part.socket?.toLowerCase().includes("am")
    );
  });

  const motherboards = parts.filter((part) => part.category === "Motherboard");
  const gpus = parts.filter((part) => part.category === "GPU");
  const memories = parts.filter((part) => part.category === "RAM");
  const storages = parts.filter((part) => part.category === "Storage");
  const coolers = parts.filter((part) => part.category === "Cooler");
  const cases = parts.filter((part) => part.category === "Case");
  const psus = parts.filter((part) => part.category === "PSU");
  const monitors = parts.filter((part) => part.category === "Monitor");

  const selectedParts = [
    processor,
    motherboard,
    gpu,
    memory,
    storageA,
    storageB,
    coolingSystem,
    casePart,
    psu,
    monitor,
  ]
    .map((id) => parts.find((part) => part.id === id))
    .filter(Boolean) as Part[];

  const totalPrice = selectedParts.reduce((sum, part) => sum + part.price, 0);

  const copyOffer = async () => {
  const offerText = `
🖥️ عرض تجميعة PC

Processor: ${selectedParts.find((p) => p.id === processor)?.name || "غير محدد"}
Motherboard: ${selectedParts.find((p) => p.id === motherboard)?.name || "غير محدد"}
Graphics Card: ${selectedParts.find((p) => p.id === gpu)?.name || "غير محدد"}
Memory: ${selectedParts.find((p) => p.id === memory)?.name || "غير محدد"}
Storage A: ${selectedParts.find((p) => p.id === storageA)?.name || "غير محدد"}
Storage B: ${selectedParts.find((p) => p.id === storageB)?.name || "غير محدد"}
Cooling System: ${selectedParts.find((p) => p.id === coolingSystem)?.name || "غير محدد"}
Case: ${selectedParts.find((p) => p.id === casePart)?.name || "غير محدد"}
Power Supply: ${selectedParts.find((p) => p.id === psu)?.name || "غير محدد"}
Monitor: ${selectedParts.find((p) => p.id === monitor)?.name || "غير محدد"}

💰 السعر التقريبي:
${totalPrice.toLocaleString()} IQD

📝 ملاحظات:
${notes || "لا توجد ملاحظات"}
`;

  try {
    await navigator.clipboard.writeText(offerText);
    alert("تم نسخ العرض ✅");
  } catch {
    alert("فشل نسخ العرض ❌");
  }
};

  return (
    <main className="min-h-screen bg-zinc-100 text-zinc-900">
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <p className="text-sm text-zinc-500 mb-2">PC Builder Iraq</p>

          <h1 className="text-4xl md:text-5xl font-bold">
            مواصفات تجميعة الكمبيوتر
          </h1>

          <p className="text-zinc-500 mt-4">
            اختر القطع وشوف السعر التقريبي للتجميعة
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-6 md:p-10">
          <div className="mb-8 text-center">
            <label className="block font-semibold mb-3">اختر نوع المنصة</label>

            <select
              value={platform}
              onChange={(e) => {
                setPlatform(e.target.value);
                setProcessor("");
              }}
              className="w-full md:w-80 bg-white border border-zinc-300 rounded-xl p-3 text-center outline-none focus:border-green-500"
            >
              <option value="Intel">Intel</option>
              <option value="AMD">AMD</option>
            </select>
          </div>

          <div className="space-y-6">
            <SpecRow
              title="PROCESSOR"
              label="اختر Processor"
              value={processor}
              onChange={setProcessor}
              items={cpus}
            />

            <SpecRow
              title="MOTHERBOARD"
              label="اختر Motherboard"
              value={motherboard}
              onChange={setMotherboard}
              items={motherboards}
            />

            <SpecRow
              title="GRAPHICS CARD"
              label="اختر Graphics Card"
              value={gpu}
              onChange={setGpu}
              items={gpus}
            />

            <SpecRow
              title="MEMORY"
              label="اختر Memory"
              value={memory}
              onChange={setMemory}
              items={memories}
            />

            <SpecRow
              title="STORAGE A"
              label="اختر Storage A"
              value={storageA}
              onChange={setStorageA}
              items={storages}
            />

            <SpecRow
              title="STORAGE B"
              label="اختر Storage B"
              value={storageB}
              onChange={setStorageB}
              items={storages}
            />

            <SpecRow
              title="COOLING SYSTEM"
              label="اختر Cooling System"
              value={coolingSystem}
              onChange={setCoolingSystem}
              items={coolers}
            />

            <SpecRow
              title="CASE"
              label="اختر Case"
              value={casePart}
              onChange={setCasePart}
              items={cases}
            />

            <SpecRow
              title="POWER SUPPLY"
              label="اختر Power Supply"
              value={psu}
              onChange={setPsu}
              items={psus}
            />

            <SpecRow
              title="MONITOR"
              label="اختر Monitor"
              value={monitor}
              onChange={setMonitor}
              items={monitors}
            />

            <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] items-start gap-4">
              <div className="font-bold text-sm md:text-right">
                NOTES:
              </div>

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="اكتب ملاحظات إضافية للزبون..."
                className="w-full min-h-32 bg-white border border-zinc-300 rounded-xl p-4 outline-none focus:border-green-500 resize-none"
              />
            </div>
          </div>

          <div className="mt-10 bg-zinc-900 text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-zinc-400 text-sm">السعر التقريبي</p>

              <h2 className="text-3xl font-bold">
                {totalPrice.toLocaleString()} IQD
              </h2>
            </div>

            <button
  onClick={copyOffer}
  className="bg-green-500 hover:bg-green-600 text-black font-bold px-6 py-3 rounded-xl transition"
>
  نسخ العرض للزبون
</button>

          {notes && (
            <div className="mt-6 bg-zinc-100 border border-zinc-200 rounded-2xl p-5">
              <p className="font-bold mb-2">ملاحظات إضافية:</p>
              <p className="text-zinc-700 whitespace-pre-line">{notes}</p>
            </div>
          )}
        </div>
      </div>
      </section>
    </main>
  );
}

function SpecRow({
  title,
  label,
  value,
  onChange,
  items,
}: {
  title: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  items: Part[];
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] items-center gap-4">
      <div className="font-bold text-sm md:text-right">{title}:</div>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white border border-zinc-300 rounded-xl p-4 outline-none focus:border-green-500"
      >
        <option value="">{label}</option>

        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name} - {item.price.toLocaleString()} IQD
          </option>
        ))}
      </select>
    </div>
  );
}