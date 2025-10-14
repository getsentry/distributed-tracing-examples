window.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementsByTagName("form")[0];

  form.addEventListener("submit", (evt) => {
    evt.preventDefault();

    const traceId = uuid.v4();
    const spanId = uuid.v4();
    const email = form.querySelector('input[name="email"]').value;

    console.log(
      "Initiate inviteUser POST request",
      `[traceId: ${traceId},`,
      `spanId: ${spanId}]`
    );

    fetch("/api/v1/inviteUser", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "trace-id": traceId,
        "parent-id": spanId,
      },
      body: JSON.stringify({ email }),
    })
      .then((data) => {
        console.log("Success!");
      })
      .catch((err) => {
        console.log("Something bad happened", `[traceId: ${traceId}]`);
      });
  });
});
