import type { StudentFormValues } from "@/components/students/StudentForm";

const num = (v: string) => (v === "" ? 0 : Number(v) || 0);
const text = (v: string) => (v.trim() === "" ? null : v.trim());

/** Turns form strings into a database row payload. */
export function toStudentPayload(v: StudentFormValues) {
  return {
    full_name: v.full_name.trim(),
    dob: text(v.dob),
    gender: text(v.gender),
    admission_date: v.admission_date || new Date().toISOString().slice(0, 10),
    session_id: v.session_id || null,
    class_id: v.class_id || null,
    section_id: v.section_id || null,
    roll_no: text(v.roll_no),
    father_name: text(v.father_name),
    mother_name: text(v.mother_name),
    guardian_name: text(v.guardian_name),
    guardian_relation: text(v.guardian_relation),
    guardian_mobile: text(v.guardian_mobile),
    whatsapp_number: text(v.whatsapp_number),
    govt_school_name: text(v.govt_school_name),
    govt_school_id: text(v.govt_school_id),
    govt_school_class: text(v.govt_school_class),
    village: text(v.village),
    post_office: text(v.post_office),
    police_station: text(v.police_station),
    district: text(v.district),
    pin_code: text(v.pin_code),
    full_address: text(v.full_address),
    transport_required: v.transport_required,
    route_id: v.route_id || null,
    bus_number: text(v.bus_number),
    pickup_stop_id: v.pickup_stop_id || null,
    pickup_time: text(v.pickup_time),
    drop_stop_id: v.drop_stop_id || null,
    drop_time: text(v.drop_time),
    traveling_fee: num(v.traveling_fee),
    monthly_guide_fee: num(v.monthly_guide_fee),
    extra_guide_fee: num(v.extra_guide_fee),
    hostel_fee: num(v.hostel_fee),
    other_fee: num(v.other_fee),
    discount: num(v.discount),
    notes: text(v.notes),
  };
}

export function monthlyTotal(s: {
  monthly_guide_fee: number;
  extra_guide_fee: number;
  traveling_fee: number;
  hostel_fee: number;
  other_fee: number;
  discount: number;
}) {
  return (
    Number(s.monthly_guide_fee) +
    Number(s.extra_guide_fee) +
    Number(s.traveling_fee) +
    Number(s.hostel_fee) +
    Number(s.other_fee) -
    Number(s.discount)
  );
}
