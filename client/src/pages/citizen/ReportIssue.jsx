
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Camera,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  createComplaint,
  getComplaintDistricts,
} from "../../services/complaintService";

const categories = [
  "Roads and potholes",
  "Garbage and sanitation",
  "Water supply",
  "Drainage and sewage",
  "Streetlights",
  "Electricity infrastructure",
  "Public parks",
  "Public infrastructure",
  "Environmental problems",
  "Other civic issues",
];

function ReportIssue() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    address: "",
    district: "",
    priority: "medium",
  });

  const [images, setImages] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    getComplaintDistricts()
      .then((response) => {
        if (active) setDistricts(response.districts || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load districts.");
      })
      .finally(() => {
        if (active) setDistrictsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageUpload = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    const remainingSlots = 4 - images.length;
    const validFiles = selectedFiles.filter((file) =>
      ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
      file.size <= 5 * 1024 * 1024
    ).slice(0, remainingSlots);

    if (validFiles.length !== selectedFiles.length) {
      setError("Only JPG, PNG or WEBP images up to 5 MB each are accepted. Maximum 4 images.");
    }
    setImages((previous) => [...previous, ...validFiles]);
    e.target.value = "";
  };

  const removeImage = (index) => {
    setImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index)
    );
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");
  setSuccess("");

  if (
    !formData.title.trim() ||
    !formData.category ||
    !formData.description.trim() ||
    !formData.address.trim() ||
    !formData.district.trim()
  ) {
    setError("Please complete all required fields.");
    return;
  }

  try {
    setLoading(true);

    const response = await createComplaint({
      title: formData.title.trim(),
      category: formData.category,
      description: formData.description.trim(),
      address: formData.address.trim(),
      district: formData.district.trim(),
      priority: formData.priority,
    }, images);

    setSuccess(
      response.message || "Your complaint has been submitted successfully."
    );

    setFormData({
      title: "",
      category: "",
      description: "",
      address: "",
      district: "",
      priority: "medium",
    });

    setImages([]);
  } catch (error) {
    setError(
      error.response?.data?.message ||
      "Unable to submit your complaint. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-[#F6F5EF] text-[#25352E]">

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#25352E]/10 bg-[#F6F5EF]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1250px] items-center justify-between px-5 sm:px-8">
          <button
            onClick={() => navigate("/citizen/dashboard")}
            className="flex items-center gap-2 text-sm font-semibold text-[#25352E]/65 transition hover:text-[#123D2C]"
          >
            <ArrowLeft size={18} />
            <span className="hidden sm:inline cursor-pointer ">Back to dashboard</span>
            <span className="sm:hidden">Back</span>
          </button>

          <div className="text-right">
            <h1 className="text-lg font-black tracking-[0.15em] text-[#123D2C]">
              JANSETU
            </h1>
            <p className="text-[9px] tracking-[0.17em] text-[#25352E]/45">
              SMART CIVIC NETWORK
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1250px] px-5 py-9 sm:px-8 sm:py-12">

        {/* Page Heading */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="mb-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[#668D3D]">
            <Sparkles size={14} />
            MAKE YOUR VOICE HEARD
          </div>

          <h2 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Report a problem.
            <br />
            <span className="text-[#668D3D]">Start a change.</span>
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#25352E]/55">
            Tell us what's happening in your neighbourhood. Your report
            can help bring attention to civic problems that need action.
          </p>
        </motion.section>

        {/* Information Banner */}
        <div className="mb-9 flex flex-col gap-3 rounded-2xl bg-[#123D2C] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C5E86C]/15 text-[#C5E86C]">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h3 className="text-sm font-semibold">
                Your privacy matters
              </h3>
              <p className="mt-1 max-w-lg text-xs leading-5 text-white/55">
                Avoid including personal contact details or sensitive
                information in your public complaint description.
              </p>
            </div>
          </div>

          <span className="w-fit rounded-full border border-[#C5E86C]/30 px-3 py-1.5 text-[9px] font-bold tracking-wider text-[#C5E86C]">
            CITIZEN REPORT
          </span>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1fr_310px]">

          {/* Form */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="min-w-0"
          >
            {/* Section 01 */}
            <section className="border-b border-[#25352E]/15 pb-9">
              <div className="mb-7 flex items-center gap-4">
                <span className="text-sm font-bold text-[#668D3D]">01</span>
                <div>
                  <h3 className="text-lg font-bold">What's the issue?</h3>
                  <p className="mt-1 text-xs text-[#25352E]/45">
                    Give your report a clear title and category.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Complaint title <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Example: Large pothole near main road"
                    className="w-full rounded-xl border border-[#25352E]/15 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-[#25352E]/30 focus:border-[#668D3D]"
                  />

                  <p className="mt-2 text-right text-[10px] text-[#25352E]/40">
                    {formData.title.length}/100
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Issue category <span className="text-red-500">*</span>
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-[#25352E]/15 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#668D3D]"
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Describe the problem <span className="text-red-500">*</span>
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={6}
                    maxLength={2000}
                    placeholder="Explain what happened, how long the issue has existed and how it affects the community..."
                    className="w-full resize-y rounded-xl border border-[#25352E]/15 bg-white px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-[#25352E]/30 focus:border-[#668D3D]"
                  />

                  <p className="mt-2 text-right text-[10px] text-[#25352E]/40">
                    {formData.description.length}/2000
                  </p>
                </div>
              </div>
            </section>

            {/* Section 02 */}
            <section className="border-b border-[#25352E]/15 py-9">
              <div className="mb-7 flex items-center gap-4">
                <span className="text-sm font-bold text-[#668D3D]">02</span>
                <div>
                  <h3 className="text-lg font-bold">Where is it happening?</h3>
                  <p className="mt-1 text-xs text-[#25352E]/45">
                    Provide the general location of the problem.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Area / Landmark / Address{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <MapPin
                      size={18}
                      className="absolute left-4 top-4 text-[#668D3D]"
                    />

                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Example: Near City Park, Main Road"
                      className="w-full rounded-xl border border-[#25352E]/15 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-[#25352E]/30 focus:border-[#668D3D]"
                    />
                  </div>

                  <p className="mt-2 text-[10px] leading-5 text-[#25352E]/45">
                    Use a public landmark or general area. Do not enter
                    your private home address.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    District <span className="text-red-500">*</span>
                  </label>

                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    required
                    disabled={districtsLoading || districts.length === 0}
                    className="w-full rounded-xl border border-[#25352E]/15 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#668D3D] disabled:bg-gray-100"
                  >
                    <option value="">
                      {districtsLoading ? "Loading districts..." : "Select your district"}
                    </option>
                    {districts.map((district) => (
                      <option key={district._id} value={district.name}>
                        {district.name}{district.state?.name ? `, ${district.state.name}` : ""}
                      </option>
                    ))}
                  </select>
                  {districts.length === 0 && !districtsLoading && (
                    <p className="mt-2 text-xs text-red-600">No districts are configured. Contact the platform administrator.</p>
                  )}
                </div>
              </div>
            </section>

            {/* Section 03 */}
            <section className="border-b border-[#25352E]/15 py-9">
              <div className="mb-7 flex items-center gap-4">
                <span className="text-sm font-bold text-[#668D3D]">03</span>
                <div>
                  <h3 className="text-lg font-bold">Add supporting evidence</h3>
                  <p className="mt-1 text-xs text-[#25352E]/45">
                    A photo can help explain the problem.
                  </p>
                </div>
              </div>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#668D3D]/40 bg-[#E7EDDA]/40 px-5 py-9 text-center transition hover:bg-[#E7EDDA]/70">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#668D3D]">
                  <Upload size={24} />
                </div>

                <p className="mt-4 text-sm font-semibold">
                  Drop your images here or browse
                </p>

                <p className="mt-2 text-[10px] text-[#25352E]/45">
                  JPG, PNG or WEBP · Maximum 4 files · 5 MB each
                </p>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={images.length >= 4}
                />
              </label>

              {images.length > 0 && (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {images.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="relative overflow-hidden rounded-xl border border-[#25352E]/10 bg-white"
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className="h-28 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute right-2 top-2 rounded-lg bg-[#123D2C] p-2 text-white"
                        aria-label="Remove image"
                      >
                        <Trash2 size={14} />
                      </button>

                      <p className="truncate px-2 py-2 text-[10px] text-[#25352E]/60">
                        {file.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Section 04 */}
            <section className="py-9">
              <div className="mb-7 flex items-center gap-4">
                <span className="text-sm font-bold text-[#668D3D]">04</span>
                <div>
                  <h3 className="text-lg font-bold">How urgent is it?</h3>
                  <p className="mt-1 text-xs text-[#25352E]/45">
                    Select the priority that best describes the issue.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    value: "low",
                    label: "Low",
                    description: "Can wait",
                    color: "border-[#8DBD45]",
                  },
                  {
                    value: "medium",
                    label: "Medium",
                    description: "Needs attention",
                    color: "border-[#D6A43C]",
                  },
                  {
                    value: "high",
                    label: "High",
                    description: "Needs urgent attention",
                    color: "border-[#C76A55]",
                  },
                ].map((priority) => (
                  <button
                    key={priority.value}
                    type="button"
                    onClick={() =>
                      setFormData((previous) => ({
                        ...previous,
                        priority: priority.value,
                      }))
                    }
                    className={`rounded-xl border-2 p-4 text-left transition ${
                      formData.priority === priority.value
                        ? `${priority.color} bg-white`
                        : "border-[#25352E]/10 bg-transparent hover:bg-white/60"
                    }`}
                  >
                    <span className="text-sm font-bold">
                      {priority.label}
                    </span>

                    <p className="mt-1 text-[10px] text-[#25352E]/45">
                      {priority.description}
                    </p>

                    {formData.priority === priority.value && (
                      <CheckCircle2
                        size={17}
                        className="mt-3 text-[#668D3D]"
                      />
                    )}
                  </button>
                ))}
              </div>

              <p className="mt-3 flex items-start gap-2 text-[10px] leading-5 text-[#25352E]/45">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                Priority is a citizen suggestion. The reviewing team may
                assess it independently.
              </p>
            </section>

            {/* Form Error / Preview Notice */}
            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#668D3D]/25 bg-[#E7EDDA] p-4 text-xs leading-5 text-[#123D2C]">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {success && (
  <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-300 bg-green-50 p-4 text-xs leading-5 text-green-800">
    <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
    <div>
      <p className="font-bold">Complaint submitted successfully!</p>
      <p>{success}</p>
    </div>
  </div>
)}

            {/* Submit */}
            <div className="flex flex-col gap-4 border-t border-[#25352E]/15 pt-7 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-[10px] leading-5 text-[#25352E]/45">
                By continuing, you confirm that the information provided
                is accurate to the best of your knowledge.
              </p>

              <button
  type="submit"
  disabled={loading}
  className="flex cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#123D2C] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#1B5039] disabled:cursor-not-allowed disabled:opacity-60"
>
  {loading ? "Submitting..." : "Submit Report"}

  {!loading && <ArrowRight size={17} />}
</button>
            </div>
          </motion.form>

          {/* Right Side Information */}
          <aside className="space-y-7 lg:sticky lg:top-28 lg:self-start">

            <div className="rounded-2xl bg-[#E7EDDA] p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#123D2C] text-[#C5E86C]">
                <FileText size={21} />
              </div>

              <h3 className="mt-5 text-lg font-bold">
                What happens next?
              </h3>

              <div className="mt-6 space-y-5">
                {[
                  ["01", "Report submitted", "Your complaint enters the review process."],
                  ["02", "Initial review", "The responsible team checks the information."],
                  ["03", "Department assignment", "The issue can be directed to the relevant team."],
                  ["04", "Progress updates", "You can follow the complaint journey."],
                ].map((item) => (
                  <div key={item[0]} className="flex gap-3">
                    <span className="text-xs font-bold text-[#668D3D]">
                      {item[0]}
                    </span>

                    <div>
                      <p className="text-xs font-bold">{item[1]}</p>
                      <p className="mt-1 text-[10px] leading-5 text-[#25352E]/50">
                        {item[2]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#25352E]/15 pt-6">
              <div className="flex items-center gap-2 text-[#668D3D]">
                <ShieldCheck size={18} />
                <p className="text-xs font-bold">Responsible reporting</p>
              </div>

              <p className="mt-3 text-xs leading-6 text-[#25352E]/50">
                Report genuine civic issues. Do not upload private,
                confidential or identifying information about other people.
              </p>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#25352E]/10 p-4">
              <Camera size={18} className="mt-0.5 shrink-0 text-[#668D3D]" />
              <p className="text-[10px] leading-5 text-[#25352E]/50">
                Photos selected here are currently previewed in your
                browser only. They are not uploaded to a server yet.
              </p>
            </div>
          </aside>
        </div>

        <footer className="mt-14 border-t border-[#25352E]/15 py-6 text-center text-[10px] text-[#25352E]/40">
          JANSETU © 2026 · Every Problem Deserves Attention.
        </footer>
      </main>
    </div>
  );
}

export default ReportIssue;
