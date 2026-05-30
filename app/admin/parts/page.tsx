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

export default function AdminPartsPage() {
  const [parts, setParts] = useState<Part[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
const [search, setSearch] = useState("");
const [categoryFilter, setCategoryFilter] = useState("All");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("CPU");
  const [price, setPrice] = useState("");
  const [brand, setBrand] = useState("");
  const [socket, setSocket] = useState("");
  const [ramType, setRamType] = useState("");
  const [wattage, setWattage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    fetchParts();
  }, []);

  const filteredParts = parts.filter((part) => {
    const matchesSearch = part.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" || part.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const resetForm = () => {
    setEditingId(null);
    setName("");
    // setCategory("CPU");
    setPrice("");
    setBrand("");
    setSocket("");
    setRamType("");
    setWattage("");
    setImageFile(null);
  };

  const uploadImage = async () => {
    if (!imageFile) return "";

    const fileName = `${Date.now()}-${imageFile.name}`;

    const { error: uploadError } = await supabase.storage
      .from("part-images")
      .upload(fileName, imageFile);

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage
      .from("part-images")
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const savePart = async () => {
    if (!name || !category || !price) {
      alert("اكتب اسم القطعة والنوع والسعر");
      return;
    }

    setLoading(true);

    try {
      const imageUrl = await uploadImage();

      const payload: any = {
        name,
        category,
        price: Number(price),
        brand,
        socket,
        ram_type: ramType,
        wattage: wattage ? Number(wattage) : null,
      };

      if (imageUrl) {
        payload.image_url = imageUrl;
      }

      if (editingId) {
        const { error } = await supabase
          .from("parts")
          .update(payload)
          .eq("id", editingId);

        if (error) throw new Error(error.message);

        alert("تم تعديل القطعة ✅");
      } else {
        const { error } = await supabase.from("parts").insert(payload);

        if (error) throw new Error(error.message);

        alert("تمت إضافة القطعة ✅");
      }

     const currentCategory = category;

resetForm();
setCategory(currentCategory);
fetchParts();
    } catch (error: any) {
      alert(error.message);
    }

    setLoading(false);
  };

  const startEdit = (part: Part) => {
    setEditingId(part.id);
    setName(part.name);
    setCategory(part.category);
    setPrice(String(part.price));
    setBrand(part.brand || "");
    setSocket(part.socket || "");
    setRamType(part.ram_type || "");
    setWattage(part.wattage ? String(part.wattage) : "");
    setImageFile(null);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deletePart = async (id: string) => {
    const confirmDelete = confirm("هل تريد حذف القطعة؟");
    if (!confirmDelete) return;

    const { error } = await supabase.from("parts").delete().eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    fetchParts();
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-3 sm:p-6">
      <div className="max-w-3xl mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-6">
        <h1 className="text-3xl font-bold mb-2">
          {editingId ? "تعديل قطعة" : "إضافة قطعة"}
        </h1>

        <p className="text-zinc-400 mb-8">
          أضف وعدّل القطع والأسعار والصور بدون تعديل الكود
        </p>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="اسم القطعة"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 p-3 rounded-xl outline-none"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 p-3 rounded-xl outline-none"
          >
            <option value="CPU">CPU</option>
            <option value="GPU">GPU</option>
            <option value="Motherboard">Motherboard</option>
            <option value="RAM">RAM</option>
            <option value="PSU">PSU</option>
            <option value="Storage">Storage</option>
            <option value="Case">Case</option>
            <option value="Cooler">Cooler</option>
            <option value="Monitor">Monitor</option>
          </select>

          <input
            type="number"
            placeholder="السعر بالدينار العراقي"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 p-3 rounded-xl outline-none"
          />

          <input
            type="text"
            placeholder="الشركة: AMD / Intel / Nvidia / MSI..."
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 p-3 rounded-xl outline-none"
          />

          {["CPU", "Motherboard"].includes(category) && (
  <input
    type="text"
    placeholder="Socket مثل AM5 أو LGA1700"
    value={socket}
    onChange={(e) => setSocket(e.target.value)}
    className="w-full bg-zinc-800 border border-zinc-700 p-3 rounded-xl outline-none"
  />
)}

          {["CPU", "Motherboard", "RAM"].includes(category) && (
  <input
    type="text"
    placeholder="RAM Type مثل DDR4 أو DDR5"
    value={ramType}
    onChange={(e) => setRamType(e.target.value)}
    className="w-full bg-zinc-800 border border-zinc-700 p-3 rounded-xl outline-none"
  />
)}

         {["CPU", "GPU", "PSU"].includes(category) && (
  <input
    type="number"
    placeholder="استهلاك الطاقة Wattage"
    value={wattage}
    onChange={(e) => setWattage(e.target.value)}
    className="w-full bg-zinc-800 border border-zinc-700 p-3 rounded-xl outline-none"
  />
)}

          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];

              if (!file) return;

              if (file.size > 3 * 1024 * 1024) {
                alert("حجم الصورة يجب أن يكون أقل من 3MB");
                return;
              }

              setImageFile(file);
            }}
            className="w-full bg-zinc-800 border border-zinc-700 p-3 rounded-xl outline-none"
          />

          <button
            onClick={savePart}
            disabled={loading}
            className="w-full bg-green-500 hover:bg-green-600 text-black font-bold p-4 rounded-xl disabled:opacity-50"
          >
            {loading
              ? "جاري الحفظ..."
              : editingId
              ? "حفظ التعديل"
              : "إضافة القطعة"}
          </button>

          {editingId && (
            <button
              onClick={resetForm}
              className="w-full bg-zinc-700 hover:bg-zinc-600 text-white font-bold p-4 rounded-xl"
            >
              إلغاء التعديل
            </button>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-10">
        <h2 className="text-2xl font-bold mb-6">جميع القطع</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
  <input
    type="text"
    placeholder="ابحث عن قطعة..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-xl outline-none focus:border-green-500"
  />

  <select
    value={categoryFilter}
    onChange={(e) => setCategoryFilter(e.target.value)}
    className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-xl outline-none focus:border-green-500"
  >
    <option value="All">كل الأنواع</option>
    <option value="CPU">CPU</option>
    <option value="GPU">GPU</option>
    <option value="Motherboard">Motherboard</option>
    <option value="RAM">RAM</option>
    <option value="PSU">PSU</option>
    <option value="Storage">Storage</option>
    <option value="Case">Case</option>
    <option value="Cooler">Cooler</option>
    <option value="Monitor">Monitor</option>
  </select>
</div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
          {filteredParts.map((part) => (
            <div
              key={part.id}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden"
            >
              {part.image_url && (
                <img
                  src={part.image_url}
                  alt={part.name}
                  className="w-full h-40 sm:h-48 md:h-52 object-cover"
                />
              )}

              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs bg-zinc-800 px-3 py-1 rounded-full">
                    {part.category}
                  </span>

                  <span className="text-xs text-zinc-500">{part.brand}</span>
                </div>

                <h3 className="text-xl font-bold mb-2">{part.name}</h3>

                <p className="text-green-400 font-bold mb-4">
                  {part.price.toLocaleString()} IQD
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => startEdit(part)}
                    className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-xl font-bold transition"
                  >
                    تعديل
                  </button>

                  <button
                    onClick={() => deletePart(part.id)}
                    className="bg-red-500 hover:bg-red-600 text-white p-3 rounded-xl font-bold transition"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}