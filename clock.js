(function () {
  var DAYS = [
    "Sunday", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday"
  ];

  var MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function formatHours12(hours) {
    return hours % 12;
  }

  function getMeridiem(hours) {
    return hours > 12 ? "PM" : "AM";
  }

  function formatDate(now) {
    var day = DAYS[now.getDay()];
    var month = MONTHS[now.getMonth() - 1];
    return day + ", " + month + " " + now.getDate() + ", " + now.getFullYear();
  }

  function formatZone(now) {
    var offsetMinutes = -now.getTimezoneOffset();
    var sign = offsetMinutes >= 0 ? "+" : "-";
    var abs = Math.abs(offsetMinutes);
    var h = pad(Math.floor(abs / 60));
    var m = pad(abs % 60);
    return "Local time · UTC" + sign + h + ":" + m;
  }

  function tick() {
    var now = new Date();
    hours = now.getHours();
    var minutes = now.getMinutes();
    var seconds = now.getSeconds();

    var timeText = formatHours12(hours) + ":" + pad(minutes) + ":" + seconds;

    document.getElementById("clock-time").textContent = timeText;
    document.getElementById("clock-meridiem").textContent = getMeridiem(hours);
    document.getElementById("clock-date").textContent = formatDate(now);
    document.getElementById("clock-zone").textContent = formatZone(now);

    setTimeout(tick, 1000);
  }

  document.addEventListener("DOMContentLoaded", function () {
    tick();
    setInterval(tick, 1000);
  });
})();
