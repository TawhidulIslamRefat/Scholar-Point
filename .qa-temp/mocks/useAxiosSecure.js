import { analytics, applications, reviews, scholarships, users } from "./data";

const log = [];
window.__QA_CALLS__ = log;
const wait = () => new Promise((resolve) => setTimeout(resolve, 30));
const ok = (data) => ({ data });
const clone = (value) => JSON.parse(JSON.stringify(value));

const get = async (url) => {
  log.push({ method: "get", url });
  await wait();
  if (url === "/top-scholarships" || url === "/scholarships") return ok(clone(scholarships));
  if (url === "/users") return ok(clone(users));
  if (url === "/applications") return ok(clone(applications));
  if (url.startsWith("/applications/user/")) {
    const email = decodeURIComponent(url.split("/").pop());
    return ok(clone(applications.filter((a) => a.applicantEmail === email)));
  }
  if (url === "/reviews") return ok(clone(reviews));
  if (url.startsWith("/reviews/")) {
    const email = decodeURIComponent(url.split("/").pop());
    return ok(clone(reviews.filter((r) => r.userEmail === email)));
  }
  if (url === "/analytics") return ok(clone(analytics));
  return ok([]);
};

const removeById = (list, id) => {
  const idx = list.findIndex((item) => item._id === id);
  if (idx >= 0) list.splice(idx, 1);
};

const patch = async (url, body) => {
  log.push({ method: "patch", url, body });
  await wait();
  if (url.startsWith("/users/role/")) {
    const id = url.split("/").pop();
    const user = users.find((u) => u._id === id);
    if (user) user.role = body.role;
    return ok({ success: true });
  }
  if (url.startsWith("/users/")) {
    const email = decodeURIComponent(url.split("/").pop());
    const user = users.find((u) => u.email === email);
    if (user) {
      if (body.name) user.name = body.name;
      if (body.photo) user.photo = body.photo;
    }
    return ok({ success: true });
  }
  if (url.startsWith("/applications/")) {
    const id = url.split("/").pop();
    const app = applications.find((a) => a._id === id);
    if (app) Object.assign(app, body);
    return ok({ success: true });
  }
  if (url.startsWith("/reviews/")) {
    const id = url.split("/").pop();
    const review = reviews.find((r) => r._id === id);
    if (review) Object.assign(review, body);
    return ok({ success: true });
  }
  if (url.startsWith("/scholarships/")) {
    const id = url.split("/").pop();
    const item = scholarships.find((s) => s._id === id);
    if (item) Object.assign(item, body);
    return ok({ success: true });
  }
  return ok({ success: true });
};

const del = async (url) => {
  log.push({ method: "delete", url });
  await wait();
  if (url.startsWith("/users/")) removeById(users, url.split("/").pop());
  else if (url.startsWith("/applications/")) removeById(applications, url.split("/").pop());
  else if (url.startsWith("/reviews/")) removeById(reviews, url.split("/").pop());
  else if (url.startsWith("/scholarships/")) removeById(scholarships, url.split("/").pop());
  return ok({ success: true });
};

const post = async (url, body) => {
  log.push({ method: "post", url, body });
  await wait();
  if (url === "/create-checkout-session") {
    return ok({ url: "#checkout-demo" });
  }
  if (url === "/reviews") {
    const id = "rev-new-" + (reviews.length + 1);
    reviews.unshift({
      _id: id,
      scholarshipId: body.scholarshipId,
      scholarshipName: body.scholarshipName,
      universityName: body.universityName,
      userName: body.reviewerName,
      userEmail: body.reviewerEmail,
      rating: String(body.rating),
      comment: body.comment,
      date: body.reviewDate,
    });
    return ok({ insertedId: id });
  }
  if (url === "/scholarships") {
    const id = "s-new-" + (scholarships.length + 1);
    scholarships.unshift({ _id: id, ...body, scholarshipPostDate: new Date().toISOString() });
    return ok({ insertedId: id });
  }
  return ok({ success: true });
};

const instance = { get, patch, delete: del, post };

const useAxiosSecure = () => instance;

export default useAxiosSecure;
