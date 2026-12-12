import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, UserPlus, ShieldCheck, LoaderCircle } from "lucide-react";
import {
  createAdminUser,
  getStaffAccountOptions,
} from "../../services/authService";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  role: "department_officer",
  stateId: "",
  districtId: "",
  departmentId: "",
};

const DEPARTMENT_ROLES = ["department_officer", "field_worker"];

function CreateAdminAccount() {
  const [formData, setFormData] = useState(initialForm);
  const [options, setOptions] = useState({ states: [], districts: [], departments: [] });
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getStaffAccountOptions()
      .then((data) => {
        if (active) {
          setOptions({
            states: data.states || [],
            districts: data.districts || [],
            departments: data.departments || [],
          });
        }
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Unable to load state, district and department options. Run the setup scripts first.");
      })
      .finally(() => {
        if (active) setLoadingOptions(false);
      });
    return () => { active = false; };
  }, []);

  const selectedDistrict = options.districts.find(
    (district) => district._id === formData.districtId
  );
  const effectiveStateId = formData.role === "state_admin"
    ? formData.stateId
    : selectedDistrict?.state;

  const selectedState = options.states.find(
    (state) => String(state._id) === String(effectiveStateId)
  );

  const departmentsForDistrict = useMemo(() => {
    if (!selectedDistrict) return [];
    return options.departments.filter(
      (department) => String(department.state) === String(selectedDistrict.state)
    );
  }, [options.departments, selectedDistrict]);

  const needsDepartment = DEPARTMENT_ROLES.includes(formData.role);

  const canSubmit = formData.role === "state_admin"
    ? Boolean(formData.stateId)
    : formData.role === "district_admin"
      ? Boolean(formData.districtId)
      : Boolean(formData.districtId && formData.departmentId);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
      ...(name === "role" ? { stateId: "", districtId: "", departmentId: "" } : {}),
      ...(name === "districtId" ? { departmentId: "" } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const response = await createAdminUser({
        ...formData,
        email: formData.email.trim().toLowerCase(),
        fullName: formData.fullName.trim(),
      });
      setMessage(response.message || "Account created successfully.");
      setFormData(initialForm);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5EF] px-5 py-10 text-[#25352E]">
      <div className="mx-auto max-w-2xl">
        <Link to="/staff/dashboard" className="mb-7 inline-flex items-center gap-2 font-semibold text-[#668D3D] hover:text-[#123D2C]">
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>

        <div className="rounded-3xl border border-[#E4E8DE] bg-white p-7 shadow-xl shadow-green-900/5 sm:p-10">
          <div className="mb-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E7EDDA] text-[#668D3D]">
              <UserPlus size={27} />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold text-[#123D2C]">Create Staff Account</h1>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Create a department officer, field worker, district admin or state admin with the correct operational scope.
            </p>
          </div>

          {message && <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{message}</div>}
          {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold">Full Name</label>
              <input name="fullName" value={formData.fullName} onChange={handleChange} required maxLength={100} placeholder="Enter full name" className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:border-[#668D3D]" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold">Official Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="name@department.gov.in" className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:border-[#668D3D]" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold">Phone Number</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone number (optional)" className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:border-[#668D3D]" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold">Account Role</label>
              <select name="role" value={formData.role} onChange={handleChange} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#668D3D]">
                <option value="department_officer">Department Officer</option>
                <option value="field_worker">Field Worker</option>
                <option value="district_admin">District Admin</option>
                <option value="state_admin">State Admin</option>
              </select>
            </div>

            {formData.role === "state_admin" ? (
              <div>
                <label className="mb-2 block text-sm font-semibold">Administrative State</label>
                <select name="stateId" value={formData.stateId} onChange={handleChange} required disabled={loadingOptions} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#668D3D]">
                  <option value="">Select state</option>
                  {options.states.map((state) => <option key={state._id} value={state._id}>{state.name}</option>)}
                </select>
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-2 block text-sm font-semibold">Operational District</label>
                  <select name="districtId" value={formData.districtId} onChange={handleChange} required disabled={loadingOptions} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#668D3D]">
                    <option value="">Select district</option>
                    {options.districts.map((district) => <option key={district._id} value={district._id}>{district.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold">State</label>
                  <input value={selectedState?.name || "Automatically selected from district"} readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-500" />
                </div>
                {needsDepartment && (
                  <div>
                    <label className="mb-2 block text-sm font-semibold">Department</label>
                    <select name="departmentId" value={formData.departmentId} onChange={handleChange} required disabled={!selectedDistrict || departmentsForDistrict.length === 0} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#668D3D] disabled:bg-gray-100">
                      <option value="">Select department</option>
                      {departmentsForDistrict.map((department) => <option key={department._id} value={department._id}>{department.name}</option>)}
                    </select>
                    {selectedDistrict && departmentsForDistrict.length === 0 && <p className="mt-2 text-xs text-amber-700">No active departments exist for this state. Run the department seed script first.</p>}
                  </div>
                )}
              </>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold">Temporary Password</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} minLength={8} required placeholder="Minimum 8 characters" className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:border-[#668D3D]" />
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#F0F4E9] p-4">
              <ShieldCheck size={20} className="shrink-0 text-[#668D3D]" />
              <p className="text-xs leading-6 text-gray-600">
                Only a Super Admin can create staff accounts. The backend validates every state, district and department assignment.
              </p>
            </div>

            <button type="submit" disabled={loading || loadingOptions || !canSubmit} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123D2C] py-4 font-bold text-white transition hover:bg-[#1B563C] disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? <><LoaderCircle size={18} className="animate-spin" /> Creating Account...</> : <>Create Account <UserPlus size={18} /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateAdminAccount;
