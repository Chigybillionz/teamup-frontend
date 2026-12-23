import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Button from "../../../components/Button";
import Input from "../../../components/Input";
import Logo from "../../../components/Logo";
import Textarea from "../../../components/Textarea";
import { getMyProfile } from "../../../services/dashboardService";
import styles from "./HelpContact.module.css";

const SUPPORT_EMAIL = "teamupsupport1@gmail.com";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ORDER = ["name", "email", "message"];
const DEFAULT_PROFILE = {
  name: "Ada Okafor",
  email: "ada.okafor@example.com",
};
const SAMPLE_DETAILS = {
  ...DEFAULT_PROFILE,
  message: "I need help with my TeamUp account.",
};

function validateForm({ name, email, message }) {
  const errors = {};
  const trimmedEmail = email.trim();

  if (!name.trim()) errors.name = "Enter your full name.";
  if (!trimmedEmail) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }
  if (!message.trim()) {
    errors.message = "Enter your message before submitting.";
  }

  return errors;
}

function buildMailtoUrl(form, activeTab) {
  const subject =
    activeTab === "issue" ? "TeamUp issue report" : "TeamUp support request";
  const body = [
    `Name: ${form.name.trim()}`,
    `Email: ${form.email.trim()}`,
    "",
    form.message.trim(),
  ].join("\n");

  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function HelpContact() {
  const [user, setUser] = useState(DEFAULT_PROFILE);
  const [activeTab, setActiveTab] = useState("contact");
  const [form, setForm] = useState({ ...DEFAULT_PROFILE, message: "" });
  const [errors, setErrors] = useState({});
  const [copyStatus, setCopyStatus] = useState("idle");
  const [submitStatus, setSubmitStatus] = useState("idle");

  useEffect(() => {
    if (!import.meta.env.VITE_API_URL) return undefined;

    let isMounted = true;

    getMyProfile()
      .then((response) => {
        const nextUser = {
          name: response?.user?.name || DEFAULT_PROFILE.name,
          email: response?.user?.email || DEFAULT_PROFILE.email,
        };

        if (isMounted) {
          setUser(nextUser);
          setForm((current) => ({
            ...current,
            name: nextUser.name,
            email: nextUser.email,
          }));
        }
      })
      .catch((error) => {
        console.error("Failed to load account details for support:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  function handleFieldChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSubmitStatus("idle");
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("unavailable");
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const formErrors = validateForm(form);
    setErrors(formErrors);

    const firstInvalidField = FIELD_ORDER.find((field) => formErrors[field]);
    if (firstInvalidField) {
      document.getElementById(firstInvalidField)?.focus();
      return;
    }

    window.location.assign(buildMailtoUrl(form, activeTab));
    setSubmitStatus("opened");
  }

  function handleSampleDetails() {
    setForm(SAMPLE_DETAILS);
    setErrors({});
    setSubmitStatus("idle");
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/dashboard" className={styles.logoLink} aria-label="TeamUp home">
          <Logo />
        </Link>
        <div className={styles.breadcrumb} aria-label="Account breadcrumb">
          <Link to="/settings">Settings</Link>
          <span aria-hidden="true">/</span>
          <span className={styles.accountName}>{user.name}</span>
        </div>
      </header>

      <div className={styles.contentGrid}>
        <aside className={styles.sidebar} aria-label="Settings navigation">
          <h2 className={styles.sidebarHeading}>Account Settings</h2>
          <nav className={styles.settingsNav} aria-label="Account settings">
            <NavLink
              to="/settings/help-contact"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
              }
              aria-current="page"
            >
              Help &amp; Contact
            </NavLink>
            <span className={styles.navLink} aria-disabled="true">
              Project Billing
            </span>
          </nav>
        </aside>

        <main className={styles.main}>
          <div className={styles.intro}>
            <h1 className={styles.heading}>Help &amp; Contact</h1>
            <p className={styles.description}>
              Get help with your account, projects, and TeamUp features.
            </p>
          </div>

          <section className={styles.emailCard} aria-labelledby="teamup-email-heading">
            <div className={styles.emailDetails}>
              <h2 className={styles.emailHeading} id="teamup-email-heading">
                Email TeamUp
              </h2>
              <a className={styles.emailAddress} href={`mailto:${SUPPORT_EMAIL}`}>
                {SUPPORT_EMAIL}
              </a>
            </div>
            <button
              className={styles.copyButton}
              type="button"
              onClick={handleCopyEmail}
            >
              {copyStatus === "copied" ? "Copied" : "Copy email"}
            </button>
            <span className={styles.visuallyHidden} aria-live="polite">
              {copyStatus === "copied"
                ? "Support email copied."
                : copyStatus === "unavailable"
                  ? "Clipboard access is unavailable. Select and copy the email address."
                  : ""}
            </span>
          </section>

          <section className={styles.formCard} aria-labelledby="help-form-heading">
            <div className={styles.tabs} role="tablist" aria-label="Support request type">
              <button
                className={`${styles.tab} ${activeTab === "contact" ? styles.tabActive : ""}`}
                id="contact-support-tab"
                type="button"
                role="tab"
                aria-selected={activeTab === "contact"}
                aria-controls="support-form-panel"
                onClick={() => setActiveTab("contact")}
              >
                Contact Support
              </button>
              <button
                className={`${styles.tab} ${activeTab === "issue" ? styles.tabActive : ""}`}
                id="report-issue-tab"
                type="button"
                role="tab"
                aria-selected={activeTab === "issue"}
                aria-controls="support-form-panel"
                onClick={() => setActiveTab("issue")}
              >
                Report an Issue
              </button>
            </div>

            <div
              className={styles.formPanel}
              id="support-form-panel"
              role="tabpanel"
              aria-labelledby={activeTab === "contact" ? "contact-support-tab" : "report-issue-tab"}
            >
              <h2 className={styles.formHeading} id="help-form-heading">
                How can we help?
              </h2>
              <p className={styles.formDescription}>
                Your name and email are filled in from your TeamUp account.
              </p>

              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <div className={styles.fields}>
                  <Input
                    id="name"
                    label="Full Name"
                    name="name"
                    value={form.name}
                    onChange={handleFieldChange}
                    required
                    error={errors.name}
                    autoComplete="name"
                  />
                  <Input
                    id="email"
                    label="Email Address"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleFieldChange}
                    required
                    error={errors.email}
                    autoComplete="email"
                  />
                </div>

                <div className={styles.messageField}>
                  <Textarea
                    id="message"
                    label="Message Body"
                    name="message"
                    value={form.message}
                    onChange={handleFieldChange}
                    placeholder="Share what you need help with..."
                    required
                    error={errors.message}
                    rows={3}
                  />
                </div>

                <div className={styles.formActions}>
                  <button
                    className={styles.sampleButton}
                    type="button"
                    onClick={handleSampleDetails}
                  >
                    Use sample details
                  </button>
                  <Button type="submit">Submit</Button>
                </div>
                <p className={styles.submitMessage} aria-live="polite">
                  {submitStatus === "opened"
                    ? "Your email app should open with your support request."
                    : ""}
                </p>
              </form>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default HelpContact;
