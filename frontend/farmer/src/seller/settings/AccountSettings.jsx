import React, { useRef, useState, useEffect } from "react";
import {
  CheckCircle2,
  Facebook,
  Instagram,
  Twitter,
  Upload,
  Youtube,
} from "lucide-react";

import apiClient from "../../utils/apiClient";

const stateCityMap = {
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
  Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala"],
};

export default function AccountSettings() {
  const [statusMessage, setStatusMessage] = useState("");
  const fileInputRef = useRef(null);

  // States mapped to Backend structures
  const [storeData, setStoreData] = useState({
    storeName: "",
    storeTagline: "",
    storeDescription: "",
    storeEmail: "",
    phone: "",
    address: "",
    state: "Maharashtra",
    city: "Pune",
    pincode: "",
  });

  const [businessData, setBusinessData] = useState({
    sellerName: "",
    farmType: "Organic Farm",
    experience: "5+ Years",
    employees: 0,
    gstNumber: "",
    panNumber: "",
  });

  const [socialLinks, setSocialLinks] = useState({
    facebook: "",
    instagram: "",
    youtube: "",
    twitter: "",
  });

  const [storeSettings, setStoreSettings] = useState({
    enableStore: true,
    showOnHomepage: true,
    allowContact: true,
    vacationMode: false,
    vacationMessage: "",
  });

  const [logoPreview, setLogoPreview] = useState(null);
  const [logoFile, setLogoFile] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchProfileData = async () => {
      let token = localStorage.getItem("access") || localStorage.getItem("accessToken");
      if (!token) {
        const sessionUserStr = localStorage.getItem("user");
        if (sessionUserStr) {
          const sessionUser = JSON.parse(sessionUserStr);
          token = sessionUser?.access || sessionUser?.token;
        }
      }

      if (!token) return;

      try {
        const response = await apiClient.get("/profiles/");
        if (!isMounted) return;
        const data = response.data;

        setStoreData({
          storeName: data.store_name || "",
          storeTagline: data.store_tagline || "",
          storeDescription: data.store_description || "",
          storeEmail: data.store_email || "",
          phone: data.phone || data.alternative_phone || "",
          address: data.farm_address?.addressLine || "",
          state: data.farm_address?.state || "Maharashtra",
          city: data.farm_address?.city || "Pune",
          pincode: data.farm_address?.pincode || "",
        });

        setBusinessData({
          sellerName: data.seller_name || data.farm_name || "",
          farmType: data.farm_type || "Organic Farm",
          experience: data.experience || "5+ Years",
          employees: data.employees || 0,
          gstNumber: data.gst_number || "",
          panNumber: data.pan_number || "",
        });

        setSocialLinks({
          facebook: data.facebook || "",
          instagram: data.instagram || "",
          youtube: data.youtube || "",
          twitter: data.twitter || "",
        });

        setStoreSettings({
          enableStore: data.enable_store ?? true,
          showOnHomepage: data.show_on_homepage ?? true,
          allowContact: data.allow_contact ?? true,
          vacationMode: data.vacation_mode ?? false,
          vacationMessage: data.vacation_message || "",
        });

        if (data.logo) {
          setLogoPreview(data.logo);
        }
      } catch (err) {
        console.error("Profile endpoint error:", err);
      }
    };

    fetchProfileData();

    window.addEventListener("local-auth-change", fetchProfileData);
    window.addEventListener("storage", fetchProfileData);

    return () => {
      isMounted = false;
      window.removeEventListener("local-auth-change", fetchProfileData);
      window.removeEventListener("storage", fetchProfileData);
    };
  }, []);

  const notify = (message) => {
    setStatusMessage(message);
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => setStatusMessage(""), 4000);
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    if (file.size > 2 * 1024 * 1024) {
      notify("Please select an image smaller than 2 MB.");
      return;
    }
    setLogoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setLogoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const updateStore = (event) => {
    const { name, value } = event.target;
    setStoreData((current) => ({ ...current, [name]: value }));
  };

  const updateBusiness = (event) => {
    const { name, value } = event.target;
    setBusinessData((current) => ({ ...current, [name]: value }));
  };

  const saveProfileSettings = async (updatePayload) => {
    try {
      const formData = new FormData();

      if (logoFile) {
        formData.append("logo", logoFile);
      }

      Object.keys(updatePayload).forEach((key) => {
        const value = updatePayload[key];
        if (value !== null && value !== undefined) {
          if (typeof value === "object" && !(value instanceof File)) {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, value);
          }
        }
      });

      const response = await apiClient.patch("/profiles/", formData);

      if (response.status === 200 || response.status === 201) {
        notify("Profile changes updated successfully!");
        setLogoFile(null);
      }
    } catch (err) {
      console.error("Profile save update failed", err);
      const backendMessage =
        err.response?.data?.detail ||
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        "An error occurred while saving profile.";
      notify(backendMessage);
    }
  };

  return (
    <div className="w-full space-y-6">
      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-xs font-bold text-emerald-800"
        >
          <CheckCircle2 size={16} className="text-emerald-600" />
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 sm:gap-8">
        <div className="space-y-6 lg:col-span-2 sm:space-y-8">
          {/* Store Info Form */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              saveProfileSettings({
                store_name: storeData.storeName,
                store_tagline: storeData.storeTagline,
                store_description: storeData.storeDescription,
                store_email: storeData.storeEmail,
                alternative_phone: storeData.phone,
                farm_address: {
                  addressLine: storeData.address,
                  state: storeData.state,
                  city: storeData.city,
                  pincode: storeData.pincode,
                },
              });
            }}
            className="space-y-5 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs sm:p-6"
          >
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 sm:text-sm">
              Store Information
            </h3>
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Store Logo
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-28 w-full overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-3 transition hover:border-emerald-500 flex flex-col items-center justify-center"
                >
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Store logo preview"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="flex flex-col items-center">
                      <Upload size={18} className="mb-2 text-emerald-600" />
                      <span className="text-[10px] font-black text-slate-700">
                        Click to upload
                      </span>
                      <span className="mt-1 text-[8px] text-slate-400">
                        PNG, JPG or WEBP (max. 2 MB)
                      </span>
                    </span>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </div>
              <div className="space-y-4 sm:col-span-2">
                <Field label="Store / Farm Name" required>
                  <input
                    name="storeName"
                    value={storeData.storeName}
                    onChange={updateStore}
                    required
                  />
                </Field>
                <Field label="Store Tagline">
                  <input
                    name="storeTagline"
                    value={storeData.storeTagline}
                    onChange={updateStore}
                  />
                </Field>
              </div>
            </div>
            <Field label="Store Description" required>
              <textarea
                name="storeDescription"
                value={storeData.storeDescription}
                onChange={updateStore}
                required
                rows="3"
                className="resize-none"
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Store Email" required>
                <input
                  type="email"
                  name="storeEmail"
                  value={storeData.storeEmail}
                  onChange={updateStore}
                  required
                />
              </Field>
              <Field label="Phone Number" required>
                <input
                  name="phone"
                  value={storeData.phone}
                  onChange={updateStore}
                  required
                />
              </Field>
            </div>
            <Field label="Store Address" required>
              <input
                name="address"
                value={storeData.address}
                onChange={updateStore}
                required
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="State" required>
                <select
                  value={storeData.state}
                  onChange={(event) =>
                    setStoreData((current) => ({
                      ...current,
                      state: event.target.value,
                      city: stateCityMap[event.target.value][0],
                    }))
                  }
                >
                  {Object.keys(stateCityMap).map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="City" required>
                <select name="city" value={storeData.city} onChange={updateStore}>
                  {stateCityMap[storeData.state]?.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Pincode" required>
                <input
                  name="pincode"
                  value={storeData.pincode}
                  onChange={updateStore}
                  required
                />
              </Field>
            </div>
            <SaveButton>Save Changes</SaveButton>
          </form>

          {/* Social Links Form */}
          <section className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs sm:p-6">
            <h3 className="mb-5 text-xs font-black uppercase tracking-wider text-slate-900 sm:text-sm">
              Social Links
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SocialInput
                icon={Facebook}
                color="text-blue-600"
                name="facebook"
                value={socialLinks.facebook}
                onChange={setSocialLinks}
                label="Facebook"
              />
              <SocialInput
                icon={Youtube}
                color="text-rose-600"
                name="youtube"
                value={socialLinks.youtube}
                onChange={setSocialLinks}
                label="YouTube"
              />
              <SocialInput
                icon={Instagram}
                color="text-pink-600"
                name="instagram"
                value={socialLinks.instagram}
                onChange={setSocialLinks}
                label="Instagram"
              />
              <SocialInput
                icon={Twitter}
                color="text-sky-500"
                name="twitter"
                value={socialLinks.twitter}
                onChange={setSocialLinks}
                label="Twitter"
              />
            </div>
            <SaveButton
              onClick={() =>
                saveProfileSettings({
                  facebook: socialLinks.facebook,
                  instagram: socialLinks.instagram,
                  youtube: socialLinks.youtube,
                  twitter: socialLinks.twitter,
                })
              }
            >
              Save Changes
            </SaveButton>
          </section>
        </div>

        <div className="space-y-6 sm:space-y-8">
          {/* Business Information */}
          <section className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs sm:p-6">
            <h3 className="mb-5 text-xs font-black uppercase tracking-wider text-slate-900 sm:text-sm">
              Business Information
            </h3>
            <div className="space-y-4">
              <Field label="Farmer / Seller Name" required>
                <input
                  name="sellerName"
                  value={businessData.sellerName}
                  onChange={updateBusiness}
                  required
                />
              </Field>
              <Field label="Farm Type">
                <select
                  name="farmType"
                  value={businessData.farmType}
                  onChange={updateBusiness}
                >
                  <option value="Organic Farm">Organic Farm</option>
                  <option value="Dairy Farm">Dairy Farm</option>
                  <option value="Hydroponic Farm">Hydroponic Farm</option>
                </select>
              </Field>
              <Field label="Years of Experience">
                <select
                  name="experience"
                  value={businessData.experience}
                  onChange={updateBusiness}
                >
                  <option value="Less than 5 Years">Less than 5 Years</option>
                  <option value="5+ Years">5+ Years</option>
                  <option value="10+ Years">10+ Years</option>
                </select>
              </Field>
              <Field label="Number of Employees">
                <input
                  type="number"
                  min="0"
                  name="employees"
                  value={businessData.employees}
                  onChange={updateBusiness}
                />
              </Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="GST Number">
                  <input
                    name="gstNumber"
                    value={businessData.gstNumber}
                    onChange={updateBusiness}
                  />
                </Field>
                <Field label="PAN Number">
                  <input
                    name="panNumber"
                    value={businessData.panNumber}
                    onChange={updateBusiness}
                  />
                </Field>
              </div>
            </div>
            <SaveButton
              onClick={() =>
                saveProfileSettings({
                  farm_name: businessData.sellerName,
                  farm_type: businessData.farmType,
                  experience: businessData.experience,
                  employees: businessData.employees,
                  gst_number: businessData.gstNumber,
                  pan_number: businessData.panNumber,
                })
              }
            >
              Save Changes
            </SaveButton>
          </section>

          {/* Store Settings */}
          <section className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs sm:p-6">
            <h3 className="mb-5 text-xs font-black uppercase tracking-wider text-slate-900 sm:text-sm">
              Store Settings
            </h3>
            <div className="space-y-4">
              <SettingToggle
                label="Enable Store"
                description="Your store is visible to customers"
                checked={storeSettings.enableStore}
                onChange={(checked) =>
                  setStoreSettings((current) => ({
                    ...current,
                    enableStore: checked,
                  }))
                }
              />
              <SettingToggle
                label="Show store on homepage"
                checked={storeSettings.showOnHomepage}
                onChange={(checked) =>
                  setStoreSettings((current) => ({
                    ...current,
                    showOnHomepage: checked,
                  }))
                }
              />
              <SettingToggle
                label="Allow customers to contact me"
                checked={storeSettings.allowContact}
                onChange={(checked) =>
                  setStoreSettings((current) => ({
                    ...current,
                    allowContact: checked,
                  }))
                }
              />
              <SettingToggle
                label="Vacation Mode"
                description="Temporarily close your store"
                checked={storeSettings.vacationMode}
                onChange={(checked) =>
                  setStoreSettings((current) => ({
                    ...current,
                    vacationMode: checked,
                  }))
                }
              />
              <Field label="Vacation Message">
                <textarea
                  rows="2"
                  value={storeSettings.vacationMessage}
                  onChange={(event) =>
                    setStoreSettings((current) => ({
                      ...current,
                      vacationMessage: event.target.value,
                    }))
                  }
                  className="resize-none"
                />
              </Field>
            </div>
            <SaveButton
              onClick={() =>
                saveProfileSettings({
                  enable_store: storeSettings.enableStore,
                  show_on_homepage: storeSettings.showOnHomepage,
                  allow_contact: storeSettings.allowContact,
                  vacation_mode: storeSettings.vacationMode,
                  vacation_message: storeSettings.vacationMessage,
                })
              }
            >
              Save Changes
            </SaveButton>
          </section>
        </div>
      </div>
    </div>
  );
}

// Sub-components
function Field({ label, required, children }) {
  const control = React.cloneElement(React.Children.only(children), {
    className: `${
      children.props.className || ""
    } w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500 dynamic-input`,
  });
  return (
    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400">
      {label}
      {required && <span className="text-rose-500"> *</span>}
      <span className="mt-1.5 block">{control}</span>
    </label>
  );
}

function SaveButton({ children, onClick }) {
  return (
    <button
      type={onClick ? "button" : "submit"}
      onClick={onClick}
      className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
    >
      {children}
    </button>
  );
}

function SocialInput({ icon: ViewIcon, color, name, value, onChange, label }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-1.5 focus-within:border-emerald-500 bg-white">
      <ViewIcon size={16} className={`${color} shrink-0`} />
      <span className="hidden text-[11px] font-black text-slate-400 sm:inline">
        {label}
      </span>
      <input
        name={name}
        value={value || ""}
        onChange={(event) =>
          onChange((current) => ({ ...current, [name]: event.target.value }))
        }
        className="min-w-0 flex-1 bg-transparent py-1 text-xs font-bold text-slate-800 outline-none"
      />
    </div>
  );
}

function SettingToggle({ label, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 select-none">
      <input
        type="checkbox"
        checked={checked || false}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 accent-emerald-600 rounded"
      />
      <span className="text-xs font-bold text-slate-700">
        {label}
        {description && (
          <span className="ml-1 block text-[11px] font-medium text-slate-400 sm:inline">
            ({description})
          </span>
        )}
      </span>
    </label>
  );
}