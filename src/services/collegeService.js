const USE_MOCK = true;

let mockColleges = [
  { id: 101, name: "ABC Engineering College", status: "PENDING", createdAt: "2024-01-12T09:15:00Z", rejectionReason: "" },
  { id: 102, name: "XYZ Medical College", status: "APPROVED", createdAt: "2024-01-05T11:30:00Z", rejectionReason: "" },
  { id: 103, name: "Sunrise Arts & Science", status: "PENDING", createdAt: "2024-02-18T14:05:00Z", rejectionReason: "" },
  { id: 104, name: "Greenfield Business School", status: "APPROVED", createdAt: "2024-03-02T10:10:00Z", rejectionReason: "" },
  { id: 105, name: "Riverdale Law College", status: "PENDING", createdAt: "2024-03-22T08:45:00Z", rejectionReason: "" },
  { id: 106, name: "Northbridge Polytechnic", status: "REJECTED", createdAt: "2024-04-09T12:20:00Z", rejectionReason: "Insufficient accreditation docs" },
  { id: 107, name: "Lakeside College of Design", status: "APPROVED", createdAt: "2024-05-14T16:00:00Z", rejectionReason: "" },
  { id: 108, name: "Hillcrest Nursing Institute", status: "REJECTED", createdAt: "2024-06-01T09:00:00Z", rejectionReason: "Pending clinical affiliation" },
  { id: 109, name: "Metro City Tech", status: "APPROVED", createdAt: "2024-06-25T07:50:00Z", rejectionReason: "" },
  { id: 110, name: "Evergreen Agriculture College", status: "PENDING", createdAt: "2024-07-03T13:15:00Z", rejectionReason: "" },
];

export const getColleges = async () => {
  if (USE_MOCK) {
    return Promise.resolve({ data: [...mockColleges] });
  }
  // TODO: Replace with real API once backend is ready
  // const res = await api.get("/superadmin/colleges");
  // return res;
  throw new Error("Backend mode not implemented");
};

export const approveCollege = async (id) => {
  if (USE_MOCK) {
    mockColleges = mockColleges.map((c) =>
      c.id === id ? { ...c, status: "APPROVED", rejectionReason: "" } : c
    );
    return Promise.resolve();
  }
  // const res = await api.post(`/superadmin/colleges/${id}/approve`);
  // return res;
  throw new Error("Backend mode not implemented");
};

export const rejectCollege = async (id, reason) => {
  if (USE_MOCK) {
    mockColleges = mockColleges.map((c) =>
      c.id === id ? { ...c, status: "REJECTED", rejectionReason: reason } : c
    );
    return Promise.resolve();
  }
  // const res = await api.post(`/superadmin/colleges/${id}/reject`, { reason });
  // return res;
  throw new Error("Backend mode not implemented");
};

export const deleteCollege = async (id) => {
  if (USE_MOCK) {
    mockColleges = mockColleges.filter((c) => c.id !== id);
    return Promise.resolve();
  }
  // const res = await api.delete(`/superadmin/colleges/${id}`);
  // return res;
  throw new Error("Backend mode not implemented");
};

export default { getColleges, approveCollege, rejectCollege, deleteCollege };
