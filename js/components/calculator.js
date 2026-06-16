/**
 * DanaKu - Built-in Calculator Component
 */

const Calculator = {
    expression: '',

    open: function() {
        const modal = document.getElementById('calc-modal');
        if (modal) {
            this.expression = '';
            this.updateDisplay('0');
            modal.classList.remove('hidden');
        }
    },

    close: function() {
        const modal = document.getElementById('calc-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    press: function(char) {
        const display = document.getElementById('calc-display');
        if (!display) return;

        if (char === 'C') {
            this.expression = '';
            this.updateDisplay('0');
        } else if (char === 'DEL') {
            this.expression = this.expression.slice(0, -1);
            this.updateDisplay(this.expression || '0');
        } else {
            // Block starting with operator
            if (this.expression === '' && ['+', 'x', ':', '-', '.'].includes(char)) return;
            
            // Limit length
            if (this.expression.length > 20) return;

            this.expression += char;
            this.updateDisplay(this.expression);
        }
    },

    updateDisplay: function(val) {
        const display = document.getElementById('calc-display');
        if (display) {
            // Beautify characters for screen display
            let displayVal = val.replace(/\*/g, ' × ').replace(/\//g, ' ÷ ');
            displayVal = displayVal.replace(/x/g, ' × ').replace(/:/g, ' ÷ ');
            display.textContent = displayVal;
        }
    },

    applyResult: function() {
        if (!this.expression) {
            Toast.show('Kalkulator kosong!', 'error');
            return;
        }

        try {
            // Replace display symbols for math evaluation
            let cleanExpr = this.expression.replace(/x/g, '*').replace(/:/g, '/');
            
            // Security whitelist regex to check for malicious script execution
            if (/[^0-9\+\-\*\/\.\s\(\)]/g.test(cleanExpr)) {
                throw new Error('Ilegal');
            }

            // Calculate mathematical expression safely
            let result = eval(cleanExpr);
            if (result === Infinity || isNaN(result)) {
                throw new Error('Bagi Nol');
            }

            // Round to 2 decimal places
            result = Math.round(result * 100) / 100;

            if (result <= 0) {
                Toast.show('Hasil kalkulator harus berupa nominal positif!', 'error');
                return;
            }

            const amountInput = document.getElementById('tx-amount');
            if (amountInput) {
                amountInput.value = result;
                Toast.show(`Hasil Rp ${result.toLocaleString('id-ID')} diterapkan ke nominal!`, 'success');
            }
            this.close();
        } catch (err) {
            Toast.show('Perhitungan matematika tidak valid!', 'error');
            this.expression = '';
            this.updateDisplay('ERROR');
        }
    }
};
