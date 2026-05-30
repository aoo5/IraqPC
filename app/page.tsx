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

export default function HomePage() {
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCpu, setSelectedCpu] = useState<Part | null>(null);
  const [selectedGpu, setSelectedGpu] = useState<Part | null>(null);
  const [selectedMotherboard, setSelectedMotherboard] = useState<Part | null>(
    null
  );
  const [selectedRam, setSelectedRam] = useState<Part | null>(null);
  const [selectedPsu, setSelectedPsu] = useState<Part | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [maxBudget, setMaxBudget] = useState(3000000);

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

      const loadedParts = data || [];
      setParts(loadedParts);

      const firstCpu = loadedParts.find((part) => part.category === "CPU");
      const firstGpu = loadedParts.find((part) => part.category === "GPU");
      const firstBoard = loadedParts.find(
        (part) => part.category === "Motherboard"
      );
      const firstRam = loadedParts.find((part) => part.category === "RAM");
      const firstPsu = loadedParts.find((part) => part.category === "PSU");

      setSelectedCpu(firstCpu || null);
      setSelectedGpu(firstGpu || null);
      setSelectedMotherboard(firstBoard || null);
      setSelectedRam(firstRam || null);
      setSelectedPsu(firstPsu || null);

      setLoading(false);
    };

    fetchParts();
  }, []);

  const cpus = parts.filter((part) => part.category === "CPU");
  const gpus = parts.filter((part) => part.category === "GPU");
  const motherboards = parts.filter((part) => part.category === "Motherboard");
  const rams = parts.filter((part) => part.category === "RAM");
  const psus = parts.filter((part) => part.category === "PSU");

  const filteredCpus = cpus.filter(
    (cpu) =>
      cpu.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      cpu.price <= maxBudget
  );

  const filteredGpus = gpus.filter(
    (gpu) =>
      gpu.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      gpu.price <= maxBudget
  );

  const filteredMotherboards = selectedCpu
    ? motherboards.filter((board) => board.socket === selectedCpu.socket)
    : motherboards;

  const filteredRams = selectedMotherboard
    ? rams.filter((ram) => ram.ram_type === selectedMotherboard.ram_type)
    : rams;

  const totalPrice =
    (selectedCpu?.price || 0) +
    (selectedGpu?.price || 0) +
    (selectedMotherboard?.price || 0) +
    (selectedRam?.price || 0) +
    (selectedPsu?.price || 0);

  const estimatedWattage =
    (selectedCpu?.wattage || 0) + (selectedGpu?.wattage || 0) + 100;

  const recommendedWattage = Math.ceil((estimatedWattage * 1.3) / 50) * 50;

  const cpuMotherboardCompatible =
    selectedCpu && selectedMotherboard
      ? selectedCpu.socket === selectedMotherboard.socket
      : false;

  const ramCompatible =
    selectedRam && selectedMotherboard
      ? selectedRam.ram_type === selectedMotherboard.ram_type
      : false;

  const psuCompatible = selectedPsu
    ? selectedPsu.wattage !== null && selectedPsu.wattage >= recommendedWattage
    : false;

  const allCompatible =
    cpuMotherboardCompatible && ramCompatible && psuCompatible;

  let buildRating = "مناسبة للاستخدام العادي";
  let gamingLevel = "1080p";

  if (
    selectedGpu?.name.includes("4070") ||
    selectedGpu?.name.includes("7900")
  ) {
    buildRating = "ممتازة للألعاب";
    gamingLevel = "1440p";
  }

  if (
    selectedGpu?.name.includes("4090") ||
    selectedGpu?.name.includes("7900 XTX")
  ) {
    buildRating = "قوية جدًا للألعاب الثقيلة";
    gamingLevel = "4K";
  }

  const saveBuild = () => {
    const build = {
      cpu: selectedCpu?.name,
      gpu: selectedGpu?.name,
      motherboard: selectedMotherboard?.name,
      ram: selectedRam?.name,
      psu: selectedPsu?.name,
      totalPrice,
    };

    localStorage.setItem("savedBuild", JSON.stringify(build));
    alert("تم حفظ التجميعة ✅");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <p>جاري تحميل القطع...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white flex">
      <div className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur border-b border-zinc-800 md:hidden">
  <div className="flex items-center justify-between p-4">
    <h2 className="text-xl font-bold">Iraq PC</h2>

    <a
      href="/specs"
      className="bg-green-500 text-black px-4 py-2 rounded-xl font-bold text-sm"
    >
      Specs
    </a>
  </div>
</div>
      <aside className="w-64 bg-zinc-900 border-r border-zinc-800 p-6 hidden md:block">
        <h2 className="text-2xl font-bold mb-10">Iraq PC</h2>

        <nav className="space-y-4">
          <a href="/" className="block w-full text-left bg-zinc-800 p-3 rounded-xl">
  Builder
</a>

          <a href="/parts" className="block w-full text-left hover:bg-zinc-800 p-3 rounded-xl transition">
  Parts
</a>

<a href="/specs" className="block w-full text-left hover:bg-zinc-800 p-3 rounded-xl transition">
  Specs Form
</a>

<a href="/admin/parts" className="block w-full text-left hover:bg-zinc-800 p-3 rounded-xl transition">
  Admin
</a>
        </nav>
      </aside>

      <div className="flex-1 p-3 sm:p-6 pt-20 md:pt-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">Iraq PC Builder</h1>

          <p className="text-zinc-400 mb-10">
            ابنِ تجميعتك واعرف التوافق والسعر المتوقع والباور المناسب بالعراق
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
              <h2 className="text-2xl font-semibold mb-6">اختيار القطع</h2>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="ابحث عن CPU أو GPU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 p-3 rounded-xl outline-none focus:border-green-500"
                />

                <div className="bg-zinc-800 border border-zinc-700 p-4 rounded-xl">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-zinc-400">
                      أقصى ميزانية للقطعة
                    </span>

                    <span className="font-bold">
                      {maxBudget.toLocaleString()} IQD
                    </span>
                  </div>

                  <input
                    type="range"
                    min="50000"
                    max="3000000"
                    step="50000"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <h3 className="mb-3 font-semibold">اختر المعالج</h3>

                  <div className="grid grid-cols-1 gap-4">
                    {filteredCpus.map((cpu) => (
                      <button
                        key={cpu.id}
                        onClick={() => {
                          const compatibleBoards = motherboards.filter(
                            (board) => board.socket === cpu.socket
                          );

                          setSelectedCpu(cpu);
                          setSelectedMotherboard(compatibleBoards[0] || null);
                        }}
                        className={`rounded-2xl overflow-hidden border transition ${
                          selectedCpu?.id === cpu.id
                            ? "border-green-500 bg-zinc-800"
                            : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                        }`}
                      >
                        {cpu.image_url && (
                          <img
                            src={cpu.image_url}
                            alt={cpu.name}
                            className="w-full h-40 object-cover"
                          />
                        )}

                        <div className="p-4 text-left">
                          <h4 className="font-bold text-lg">{cpu.name}</h4>

                          <p className="text-zinc-400 text-sm mt-1">
                            {cpu.price.toLocaleString()} IQD
                          </p>

                          <p className="text-zinc-500 text-xs mt-1">
                            {cpu.socket}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-semibold">اختر كرت الشاشة</h3>

                  <div className="grid grid-cols-1 gap-4">
                    {filteredGpus.map((gpu) => (
                      <button
                        key={gpu.id}
                        onClick={() => setSelectedGpu(gpu)}
                        className={`rounded-2xl overflow-hidden border transition ${
                          selectedGpu?.id === gpu.id
                            ? "border-green-500 bg-zinc-800"
                            : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                        }`}
                      >
                        {gpu.image_url && (
                          <img
                            src={gpu.image_url}
                            alt={gpu.name}
                            className="w-full h-40 object-cover"
                          />
                        )}

                        <div className="p-4 text-left">
                          <h4 className="font-bold text-lg">{gpu.name}</h4>

                          <p className="text-zinc-400 text-sm mt-1">
                            {gpu.price.toLocaleString()} IQD
                          </p>

                          <p className="text-zinc-500 text-xs mt-1">
                            {gpu.wattage || 0}W
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-semibold">اختر المذربورد</h3>

                  <div className="grid grid-cols-1 gap-4">
                    {filteredMotherboards.map((board) => (
                      <button
                        key={board.id}
                        onClick={() => {
                          const compatibleRams = rams.filter(
                            (ram) => ram.ram_type === board.ram_type
                          );

                          setSelectedMotherboard(board);
                          setSelectedRam(compatibleRams[0] || null);
                        }}
                        className={`rounded-2xl overflow-hidden border transition ${
                          selectedMotherboard?.id === board.id
                            ? "border-green-500 bg-zinc-800"
                            : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                        }`}
                      >
                        {board.image_url && (
                          <img
                            src={board.image_url}
                            alt={board.name}
                            className="w-full h-40 object-cover"
                          />
                        )}

                        <div className="p-4 text-left">
                          <h4 className="font-bold text-lg">{board.name}</h4>

                          <p className="text-zinc-400 text-sm mt-1">
                            {board.price.toLocaleString()} IQD
                          </p>

                          <p className="text-zinc-500 text-xs mt-1">
                            {board.socket} / {board.ram_type}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-semibold">اختر الرام</h3>

                  <div className="grid grid-cols-1 gap-4">
                    {filteredRams.map((ram) => (
                      <button
                        key={ram.id}
                        onClick={() => setSelectedRam(ram)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selectedRam?.id === ram.id
                            ? "border-green-500 bg-zinc-800"
                            : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                        }`}
                      >
                        <h4 className="font-bold text-lg">{ram.name}</h4>

                        <p className="text-zinc-400 text-sm mt-1">
                          {ram.price.toLocaleString()} IQD
                        </p>

                        <p className="text-zinc-500 text-xs mt-1">
                          {ram.ram_type}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-semibold">اختر الباور سبلاي</h3>

                  <div className="grid grid-cols-1 gap-4">
                    {psus.map((psu) => (
                      <button
                        key={psu.id}
                        onClick={() => setSelectedPsu(psu)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selectedPsu?.id === psu.id
                            ? "border-green-500 bg-zinc-800"
                            : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                        }`}
                      >
                        <h4 className="font-bold text-lg">{psu.name}</h4>

                        <p className="text-zinc-400 text-sm mt-1">
                          {psu.price.toLocaleString()} IQD
                        </p>

                        <p
                          className={`text-xs mt-1 ${
                            (psu.wattage || 0) >= recommendedWattage
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {(psu.wattage || 0) >= recommendedWattage
                            ? "كافي"
                            : "أقل من المطلوب"}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 h-fit">
              <h2 className="text-2xl font-semibold mb-6">النتائج</h2>

              <div className="space-y-4">
                <div className="bg-zinc-800 p-4 rounded-xl">
                  <p className="text-zinc-400 text-sm">السعر المتوقع</p>
                  <h3 className="text-2xl font-bold">
                    {totalPrice.toLocaleString()} IQD
                  </h3>
                </div>

                <div className="bg-zinc-800 p-4 rounded-xl">
                  <p className="text-zinc-400 text-sm">حالة التجميعة</p>
                  <h3
                    className={`font-bold ${
                      allCompatible ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {allCompatible ? "متوافقة ✅" : "تحتاج تعديل ❌"}
                  </h3>
                </div>

                <div className="bg-zinc-800 p-4 rounded-xl">
                  <p className="text-zinc-400 text-sm">تقييم التجميعة</p>
                  <h3 className="font-bold text-blue-400">{buildRating}</h3>
                  <p className="text-zinc-400 text-sm mt-1">
                    الدقة المقترحة: {gamingLevel}
                  </p>
                </div>

                <div className="bg-zinc-800 p-4 rounded-xl">
                  <p className="text-zinc-400 text-sm">
                    توافق المعالج والمذربورد
                  </p>
                  <h3
                    className={`font-bold ${
                      cpuMotherboardCompatible
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {cpuMotherboardCompatible ? "متوافق" : "غير متوافق"}
                  </h3>
                </div>

                <div className="bg-zinc-800 p-4 rounded-xl">
                  <p className="text-zinc-400 text-sm">توافق الرام</p>
                  <h3
                    className={`font-bold ${
                      ramCompatible ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {ramCompatible ? "متوافقة" : "غير متوافقة"}
                  </h3>
                </div>

                <div className="bg-zinc-800 p-4 rounded-xl">
                  <p className="text-zinc-400 text-sm">
                    استهلاك الطاقة التقريبي
                  </p>
                  <h3 className="font-bold">{estimatedWattage}W</h3>
                </div>

                <div className="bg-zinc-800 p-4 rounded-xl">
                  <p className="text-zinc-400 text-sm">الباور المقترح</p>
                  <h3 className="font-bold">{recommendedWattage}W أو أعلى</h3>
                </div>

                <button
                  onClick={saveBuild}
                  className="w-full bg-green-500 hover:bg-green-600 text-black transition p-4 rounded-xl font-bold"
                >
                  حفظ التجميعة
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}