import argparse
import random
import string
import sys
import math


def build_charset(use_letters: bool, use_digits: bool, use_symbols: bool) -> str:
    chars = ""
    if use_letters:
        chars += string.ascii_letters
    if use_digits:
        chars += string.digits
    if use_symbols:
        chars += "!@#$%&*"
    return chars


def generate_password(length: int, charset: str) -> str:
    return ''.join(random.choice(charset) for _ in range(length))


def estimate_entropy(length: int, charset: str) -> tuple[float, str]:
    pool = len(set(charset))
    if pool == 0:
        return 0.0, "No charset"
    entropy = length * math.log2(pool)
    if entropy < 28:
        label = "Very weak"
    elif entropy < 36:
        label = "Weak"
    elif entropy < 60:
        label = "Reasonable"
    elif entropy < 128:
        label = "Strong"
    else:
        label = "Very strong"
    return entropy, label


def main():
    parser = argparse.ArgumentParser(description="Gerador de senhas simples")
    parser.add_argument('-l', '--length', type=int, help='tamanho da senha (numero)')
    parser.add_argument('--no-letters', dest='letters', action='store_false', default=True,
                        help='excluir letras')
    parser.add_argument('--no-digits', dest='digits', action='store_false', default=True,
                        help='excluir digitos')
    parser.add_argument('--no-symbols', dest='symbols', action='store_false', default=True,
                        help='excluir simbolos')
    parser.add_argument('--copy', action='store_true', help='copiar senha para a area de transferencia (pyperclip)')

    args = parser.parse_args()

    if args.length is None:
        while True:
            try:
                tamanho = int(input("quantos digitos voce quer que sua senha tenha? "))
                if tamanho <= 0:
                    print("Digite um numero maior que zero.")
                    continue
                break
            except ValueError:
                print("Digite apenas numeros.")
            except EOFError:
                print("Entrada encerrada. Saindo.")
                raise SystemExit
    else:
        tamanho = args.length
        if tamanho <= 0:
            print("Digite um numero maior que zero.")
            raise SystemExit

    caracteres = build_charset(args.letters, args.digits, args.symbols)
    if not caracteres:
        print("Nenhum tipo de caractere selecionado. Ative ao menos um conjunto (letras, digitos ou simbolos).")
        raise SystemExit

    senha = generate_password(tamanho, caracteres)

    print("\nSenha gerada")
    print(senha)
    entropy, label = estimate_entropy(tamanho, caracteres)
    print(f"Entropy: {entropy:.1f} bits — Strength: {label}")

    if args.copy:
        try:
            import pyperclip

            pyperclip.copy(senha)
            print("Senha copiada para a area de transferencia.")
        except Exception:
            print("Nao foi possivel copiar: instale 'pyperclip' para usar essa funcionalidade.")


if __name__ == '__main__':
    main()