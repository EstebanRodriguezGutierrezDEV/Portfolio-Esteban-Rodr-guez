import { translations } from "./language.js";

export function getValidationMessage(field, language) {
    const dictionary = translations[language] || translations.es;
    const validity = field.validity;
    if (validity.valueMissing || (field.required && !field.value.trim())) {
        return dictionary["contact.validation.required"];
    }
    if (validity.typeMismatch) return dictionary["contact.validation.email"];
    if (validity.tooShort) {
        return dictionary["contact.validation.short"].replace("{min}", String(field.minLength));
    }
    if (validity.tooLong) {
        return dictionary["contact.validation.long"].replace("{max}", String(field.maxLength));
    }
    if (validity.patternMismatch) return dictionary["contact.validation.pattern"];
    return "";
}

export function initContactValidation() {
    const form = document.querySelector("#contacto form");
    if (!form) return;
    const fields = form.querySelectorAll("input[required], textarea[required]");
    fields.forEach((field) => {
        field.addEventListener("invalid", () => {
            field.setCustomValidity(getValidationMessage(field, document.documentElement.lang));
        });
        field.addEventListener("input", () => field.setCustomValidity(""));
    });
    document.addEventListener("portfolio:language-change", () => {
        fields.forEach((field) => {
            if (field.validity.customError) {
                field.setCustomValidity(getValidationMessage(field, document.documentElement.lang));
            }
        });
    });
}
