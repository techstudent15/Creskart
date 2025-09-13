// client/src/hooks/useForm.js

import { useState, useEffect } from 'react';

/**
 * @typedef {Object.<string, any>} FormValues - An object representing the current values of form fields.
 * @typedef {Object.<string, string>} FormErrors - An object representing validation errors for form fields.
 * @typedef {(values: FormValues) => FormErrors} ValidateFunction - A function that takes form values and returns an object of errors.
 */

/**
 * Custom hook for managing form state, input changes, and validation.
 *
 * @param {FormValues} initialValues - The initial values for the form fields.
 * @param {ValidateFunction} [validate] - An optional function to validate form values.
 * It should return an object where keys are field names
 * and values are error messages. If a field has no error,
 * it should not be present in the returned object.
 * @returns {Object} An object containing:
 * - values: The current form values.
 * - errors: The current form errors.
 * - handleChange: Function to handle input changes.
 * - handleSubmit: Function to handle form submission.
 * - setErrors: Function to manually set errors (e.g., from API responses).
 * - clearForm: Function to reset the form to its initial values.
 */
const useForm = (initialValues, validate) => {
  // State to hold the current form values
  const [values, setValues] = useState(initialValues);
  // State to hold validation errors
  const [errors, setErrors] = useState({});
  // State to track if the form has been submitted (used for displaying errors)
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Effect to run validation when values or isSubmitting changes
  useEffect(() => {
    if (isSubmitting) {
      // If a validate function is provided, run it
      const validationErrors = validate ? validate(values) : {};
      setErrors(validationErrors);

      // If no validation errors, proceed with submission logic
      if (Object.keys(validationErrors).length === 0) {
        // This is where you'd typically call a callback function passed to the hook
        // For now, we'll just log success. The actual submission logic will be in the component.
        // console.log('Form is valid, ready to submit:', values);
        setIsSubmitting(false); // Reset submitting state
      } else {
        setIsSubmitting(false); // Reset submitting state if there are errors
      }
    }
  }, [values, isSubmitting, validate]);

  /**
   * Handles changes in form input fields.
   * Updates the `values` state based on the input's `name` and `value`.
   * @param {React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>} event - The change event from the input.
   */
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setValues({
      ...values,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  /**
   * Handles form submission.
   * Prevents default form submission, runs validation, and sets `isSubmitting` to true.
   * @param {React.FormEvent<HTMLFormElement>} event - The form submission event.
   * @param {Function} onSubmitCallback - A callback function to be executed if the form is valid.
   * It will receive the `values` as an argument.
   */
  const handleSubmit = (event, onSubmitCallback) => {
    event.preventDefault(); // Prevent default browser form submission

    // Run validation immediately on submit attempt
    const validationErrors = validate ? validate(values) : {};
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      // If no errors, set submitting state and call the callback
      setIsSubmitting(true);
      if (onSubmitCallback) {
        onSubmitCallback(values);
      }
    } else {
      // If there are errors, ensure submitting state is false
      setIsSubmitting(false);
    }
  };

  /**
   * Resets the form to its initial values and clears any errors.
   */
  const clearForm = () => {
    setValues(initialValues);
    setErrors({});
    setIsSubmitting(false);
  };

  return {
    values,
    errors,
    handleChange,
    handleSubmit,
    setErrors, // Expose setErrors for external error setting (e.g., API errors)
    clearForm,
    isSubmitting, // Expose isSubmitting state
  };
};

export default useForm;
