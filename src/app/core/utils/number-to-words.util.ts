export class NumberToWordsUtil {
  private static units = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  private static tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  public static convertToWords(amount: number): string {
    if (amount === 0) return "Zero Rupees Only";

    const rupees = Math.floor(amount);
    const paise = Math.round((amount - rupees) * 100);

    let result = "";

    if (rupees > 0) {
      result += this.numberToWords(rupees) + " Rupees";
    }

    if (paise > 0) {
      if (rupees > 0) result += " and ";
      result += this.numberToWords(paise) + " Paise";
    }

    result += " Only";
    return result.trim();
  }

  private static numberToWords(num: number): string {
    if (num === 0) return "";

    if (num < 20) {
      return this.units[num];
    }

    if (num < 100) {
      return this.tens[Math.floor(num / 10)] + (num % 10 !== 0 ? " " + this.units[num % 10] : "");
    }

    if (num < 1000) {
      return this.units[Math.floor(num / 100)] + " Hundred" + (num % 100 !== 0 ? " and " + this.numberToWords(num % 100) : "");
    }

    if (num < 100000) { // Thousand
      return this.numberToWords(Math.floor(num / 1000)) + " Thousand" + (num % 1000 !== 0 ? " " + this.numberToWords(num % 1000) : "");
    }

    if (num < 10000000) { // Lakh
      return this.numberToWords(Math.floor(num / 100000)) + " Lakh" + (num % 100000 !== 0 ? " " + this.numberToWords(num % 100000) : "");
    }

    // Crore
    return this.numberToWords(Math.floor(num / 10000000)) + " Crore" + (num % 10000000 !== 0 ? " " + this.numberToWords(num % 10000000) : "");
  }
}
