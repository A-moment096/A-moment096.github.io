---
categories:
- Mathematics
- Programming
# - Phase Field
# - Others
tags:
- Number Theory
- Python
title: "How Do You Find the nth Prime?"
description: A problem from Project Euler
date: 2026-09-18T23:32:57+08:00
image: /images/ヨヒラ.jpg
imageObjectPosition: "center 30%"
math: true
license:
hidden: false
comments: true
---

*Primes are fascinating. They’re important yet hard to predict. Then along came computers. How do we find prime number $n$? And how do we find all the primes up to $n$?*

*The header is [白い雪](https://www.pixiv.net/en/users/96825901)’s [Yohira](https://www.pixiv.net/en/artworks/128484858), actually an illustration for a song by n-buna. Perfect! Let’s put on **ヨヒラ**!*

{{<music auto="https://music.163.com/#/song?id=1817414180" loop="none">}}

---

## Project Euler

One day in September 2025 I stumbled across [Project Euler](https://projecteuler.net/archives), a problem-solving site that combines math and programming. It has a lot of problems ([1,008 as I write this](https://projecteuler.net/recent)), most of which call for writing a program to compute a numerical answer.

What a toy! Last year’s me couldn’t have asked for more. I got to do math *and* write code. I tore through a whole bunch of problems (ten so far) and vowed to write two posts about the math I’d been playing with. Outside Project Euler there was another lovely question about the last digit of 2025 factorial. I was quick off the mark with that one! On August 25 I wrote [What’s the Last Nonzero Digit of 2025!?](/en/posts/math_note/factorial_last_digits/). Next up was the nth prime, and then… nothing. Ah, the sin of sloth…

A friendly reminder from my lovely friend [Chai (oneis2much)](https://oneis2much.github.io/) made me realize, a year later, that I’d *never written this post*! Time to make good on that promise. Before we dive into mysterious algorithms and code, let’s see what Project Euler asks.

### Project Euler Problem 7

Here’s problem seven.

> [!QUESTION] 7
>
> By listing the first six prime numbers: $2,3,5,7,11,$ and $13,$ we can see that the 6th prime is $13$.
>
> What is the $10\,001$st prime number?

Skip the warm-up and it’s asking for prime number $10001$. A question that short has to be hard. Everyone knows difficulty is inversely proportional to word count (right?). The snag is obvious. There’s no handy formula we can just plug $10001$ into and out pops the answer. One way to test a candidate is to check whether any smaller prime divides it. That suggests starting at the first prime and working forward one by one. With this approach it’s hard to skip ahead. We need information about earlier primes to test the current number.

Only problem seven and I’m already feeling the heat. How do we tackle it? First, what exactly is a prime?

## Primes, the Building Blocks of the Integers

We meet natural numbers and multiplication early on. Once multiplication sheds its childhood role as shorthand for repeated addition and becomes an abstract operation, an interesting difference emerges. Addition needs only $0$ and $1$ to build all the natural numbers. Multiplication has $0$, a black hole, and $1$, the identity. To generate the entire positive integer axis by multiplication alone, we’ll need infinitely many starting numbers.

Suppose our set of generators $P$ initially contains just $0$ and $1$. Multiply things in $P$ all you like and you’ll never get anything else. Let’s add $4$. Starting with $0$, $1$, and $4$, all we gain are powers of $4$, such as $16$ and $4\times 4\times 4 = 64$. Still a long way from *all* natural numbers. Throw in $6$ and we get a few more. But now add $2$ and $3$. Everything we could generate with $4$ and $6$ is already covered by $2$ and $3$! After all, $4$ is $2 \times 2$, and $6$ is $2\times 3$. What makes $2$ and $3$ special is that we can’t express them as products of other natural numbers. More precisely, our only option is $1$ times the number itself.

That was a mouthful. Let’s introduce some terminology. Writing a number as a product is a *factorization*, and the numbers we multiply are its *factors*. The only factors of $2$ and $3$ are $1$ and the number itself. Call this property $\mathfrak{p}$ for now. Both $2$ and $3$ have property $\mathfrak{p}$, whereas $4$, $6$, and $64$ lack $\mathfrak{p}$ because they have factors besides $1$ and themselves.

If we add to $P$ only numbers with property $\mathfrak{p}$, we can generate the positive integers without redundant generators. The largest possible generating set is the entire set of natural numbers. At the other extreme, we need only the numbers with property $\mathfrak{p}$, together with $0$ and $1$. You’ve probably guessed why property $\mathfrak{p}$ deserves a special name. These numbers are **primes**.

> [!DEF] Prime Number
>
> Suppose a natural number $p$ satisfies the following conditions.
>
> 1. $p > 1$;
> 2. $p$ has just one factorization up to order, $p = p \times 1$.
>
> Then $p$ is a *prime number*.

I may have had a little too much to drink. The Chinese version switches at random between the two Chinese terms for “prime.” You get a reprieve in English.

Getting impatient? “We did this in fifth grade[^1]! Why are you still going on about it?” Bear with me. We’ve already uncovered a few ways to find primes.

## Finding Primes

The obvious first move is the mighty definition itself. Check the factors of each natural number. If the only ones are $1$ and the number itself, it’s prime. Let’s flesh that out.

### Finding Primes by Definition

This works surprisingly well over a small range. It’s probably the easiest way to check small numbers by hand, say when making that table of primes up to 100 that comes with your first lesson on primes. Here’s a simple Python example.

```python
def check_prime(n:int):
    for i in range(2,n+1):
        trail_num = n / i
        if int(trail_num) == trail_num and trail_num != 1:
            return False
    return True
```

The trick is that for an integer-valued `m`, Python evaluates `int(m) == m` to `True`. A `False` result means `m` has a fractional part. Divide `n` by `i` to get `trail_num`. If the quotient is integral, `i` divides `n`. Finding a proper divisor other than $1$ rules out primality. If we make it through the loop starting at `2` without returning `False`, the number passes.

This is easy enough for small numbers. Checking the range from $2$ to $100 000$ took about 17 seconds.

![A respectable running time](./naive.png)

A small change solves our problem.

```python
def check_prime(n:int):
    for i in range(2,n+1):
        trail_num = n / i
        is_integer = (int(trail_num) == trail_num)
        if  is_integer and trail_num != 1:
            return False
    return True

primes = []
trial = 2
while len(primes) < 10001:
    if check_prime(trial):
        primes.append(trial)
    trial += 1
print(primes[-1])
```

In a little over 18 seconds, almost 19, we have our answer, $104743$. I’m fairly happy with that. It didn’t take long, and now we know all 10,001 primes. We used `append` to collect them in a list, so dump that list to a file and future queries are table lookups. Crucially, Project Euler doesn’t care which algorithm you use, or even whether you use one. It’s a fill-in-the-blank question. Type `104743` and you’re done.

As algorithms go, though, this one could do better. My hardware deserves much of the credit for that time[^2]. Could it take a whole minute on a less powerful machine? There’s room for improvement, and I bet you’ve spotted one shortcut already.

### A Small Improvement

Look at the divisions. Suppose $n$ factors as $p_1\times p_2\times \dots \times p_n$, with the primes $p_1, p_2,\dots p_n$ in ascending order. Factors come in pairs. A large prime must team up with smaller factors to recover our number. There’s no point testing integers above $\sqrt{n}$. Anything larger than $\sqrt{n}$ would have to multiply something smaller than $\sqrt{n}$ to give $n$. If nothing up to $\sqrt{n}$ divides $n$, nothing above $\sqrt{n}$ can be a proper divisor of $n$ either.

So instead of trying everything below $n$, we can stop at $\sqrt{n}$, including the endpoint. Here’s the code.

```python
import math
def check_prime_2(n: int):
    for i in range(2, int(math.sqrt(n)) + 1):
        trail_num = n / i
        is_integer = int(trail_num) == trail_num
        if is_integer and trail_num != 1:
            return False
    return True

primes = []
trial = 2
while len(primes) < 10001:
    if check_prime_2(trial):
        primes.append(trial)
    trial += 1
print(primes[-1])
```

That’s *much* faster. Three runs averaged just 177 milliseconds.

![A huge improvement!](./naive_improved.png)

No great surprise there. We’ve skipped about $n-\sqrt{n}$ candidates. Can we do even better?

### One More Tweak

Keep factoring a number until you can’t go any further and all the factors left are prime. So to test a candidate we need only look for prime divisors smaller than it. That’s easy to implement too.

```python
import math
def check_prime_3(n: int, prime_list: list):
    if n == 2:
        return True
    boundary = int(math.sqrt(n))
    for p in prime_list:
        if p >  boundary:
            break

        trail_num = n / p
        is_integer = int(trail_num) == trail_num
        if is_integer and trail_num != 1:
            return False
    return True

primes = []
trial = 2
while len(primes) < 10001:
    if check_prime_3(trial,primes):
        primes.append(trial)
    trial += 1
print(primes[-1])
```

We use our table of known primes to help test larger numbers. Where does the first prime come from? We tell the function that `2` is prime and build from there. It’s fast enough but hardly *robust* (neither were the earlier versions). What should it do with invalid input like $0.1$? We haven’t said. And our primality test can’t work alone. It relies on an external `prime_list` and implicitly assumes the list extends beyond the square root of the input $n$.

That’s as far as I’ll take this approach. Next up is an algorithm that uses the same principle from a different angle, the *sieve*.

## The Sieve of Eratosthenes

Named after the ancient Greek mathematician Eratosthenes, this algorithm is ancient and still useful. We use known primes as a *sieve* to sift new primes out of a collection of natural numbers. Previously we took a candidate $n$ and tested known primes as potential factors one at a time. A sieve works in batches. Cross off multiples of successive primes and the survivors are new primes.

### A Picture of the Primes up to 100

Here’s how it works.

![Sieving the primes up to 100](./sieve_in_100.png){width="50%"}

The gray $1$ sits this one out. It’s only there to make the grid square. The smallest prime by definition is $2$, marked in red. Since $2$ is prime, all larger multiples of $2$ are composite. Color their cells red. The unmarked number between $2$ and $2^2 = 4$ must be prime. Our next prime is $3$. Color $3$ blue and mark the larger multiples of $3$ in blue too. Some cells overlap. For instance, $12$ is a multiple of both $2$ and $3$. We don’t recolor it. In fact, when marking multiples of $3$, we can skip $2 \times 3$ because we covered it with the multiples of $2$. Start at $3 \times 3$ instead. The unmarked numbers between $3$ and $3^2 = 9$ must now be prime, giving $5$ and $7$. Repeat the process. Once we’ve marked multiples of $7$, all unmarked numbers between $7$ and $7^2 = 49$ are prime. The next prime is $11$, and squaring $11$ already gives $121$, beyond our target of $100$. Every remaining unmarked candidate is prime.

How do we find all primes up to $n$ in code?

### A Python Implementation

The idea is simple. We need a Boolean flag for each of the $n-1$ candidates. Here’s the algorithm.

```python
import math
def prime_less_than(n: int):
        sieve = [True] * (n + 1)
        sieve[0] = sieve[1] = False
        for p in range(2, math.isqrt(n) + 1):
            if sieve[p] == True:
                for j in range(p * p, n + 1, p):
                    sieve[j] = False
        prime_list = [i for i, is_prime in enumerate(sieve) if is_prime]
        return prime_list

prime_list = prime_less_than(100)
print(len(prime_list))
```

Pretty compact! A few Python tricks are doing some work. We create a Boolean list of length `n+1` indexed from `0` to `n`, with every entry initially `True`. Multiplying a list is a neat Python idiom. Then we use chained assignment, as in `a = b = 1`, to mark both `0` and `1` as nonprime. Loop from `2` up to but excluding `math.isqrt(n)+1` and mark composites `False`. Now the flag at each index tells us whether that index is prime. We only need the integer part of the square root, so `math.isqrt()` saves us wrapping `math.sqrt()` in `int()` and may have some optimizations of its own.

How do we mark composites? Our numbers are indices now. The first prime is `2`, so start at its square, `4`, and step by `2`, setting each flag to `False`. That takes care of the composite multiples of `2`. To find the next prime, stop wherever `sieve[p] == True`. I’ve written out the comparison here, though `sieve[p]` alone is enough.

Finally we need the results. Our list contains Boolean values, but the numbers we want are the indices. Can we get both at once? Enter `enumerate`. Calling `enumerate()` on a list gives us an iterator that yields index–value pairs as we work through it with a `for` loop. Here’s an example.

```python
str_list = ['a','b','c','d','e']
enum_str_list = enumerate(str_list)
print(enum_str_list)
for kv_pair in enum_str_list:
    print(kv_pair)
```

The `print` on line three gives us something cryptic like `<enumerate object at 0x00000286AF06E340>`. To see the contents, iterate over it as in lines four and five. Here’s the output.
```output
(0, 'a')
(1, 'b')
(2, 'c')
(3, 'd')
(4, 'e')
```
Each pair contains an index and the corresponding value in `str_list`. That covers `enumerate`. What about the expression in square brackets? It’s a Python *list comprehension*. It reads a little like set-builder notation. Write the expression you want first. Then `for item in list if cond` means to take each `item` in `list`, test `cond`, and evaluate the expression for that item only if it passes. Our return statement collects all indices whose flags in `sieve` are true.

All we’ve done is translate the sieve of Eratosthenes into Python. It looks unassuming, but watch it go! Let’s compare it with our old method on all primes up to `1e6`.

```python
import math
from time import perf_counter as pc


def sieve_method(n: int):
    sieve = [True] * (n + 1)
    sieve[0] = sieve[1] = False
    for p in range(2, math.isqrt(n) + 1):
        if sieve[p] == True:
            for j in range(p * p, n + 1, p):
                sieve[j] = False
    prime_list = [i for i, is_prime in enumerate(sieve) if is_prime]
    return prime_list


def by_definition_method(n: int):
    p_list = []
    is_prime = True
    for i in range(2, n + 1):
        if i == 2:
            is_prime = True
        boundary = math.isqrt(i)
        for p in p_list:
            if p > boundary:
                is_prime = True
                break

            trail_num = i / p
            is_integer = int(trail_num) == trail_num
            if is_integer and trail_num != 1:
                is_prime = False
                break
        p_list.append(i) if is_prime == True else 1
        is_prime = True

    return p_list


big_n = int(1e6)

start_sieve = pc()
prime_list_sieve = sieve_method(big_n)
end_sieve = pc()
print(f"sieve method with n = {big_n} time consuming: {end_sieve - start_sieve}")

start_naive = pc()
prime_list_naive = by_definition_method(big_n)
end_naive = pc()
print(f"Naive method with n = {big_n} time consuming: {end_naive - start_naive}")

assert prime_list_sieve == prime_list_naive
```

Here `by_definition_method` adapts `check_prime_3` to find all primes up to $n$. We use `time.perf_counter` to time both runs. Here are the results.

```output
sieve method with n = 1000000 time consuming: 0.07576959999278188
Naive method with n = 1000000 time consuming: 0.736862099962309
```

It looks like a factor of ten, but that’s only part of the story. I tried `1e8`. The sieve finished in under ten seconds, give or take, while the old method was still huffing and puffing with no answer in sight… Long live the sieve!

Can we go faster still? Oh, my friend, we’ve got plenty of tricks left!

## Let’s Improve the Sieve!

We can work on two fronts, the language implementation and the algorithm itself. Let’s meet `bytearray` first.

### Replacing `list[bool]` with `bytearray`

Python means it when it says everything is an object. A `list` stores references to Boolean objects rather than packing the flags themselves into contiguous memory. Python also gives us a lower-level tool, `bytearray`. Put in `b"\x00"` and `b"\x01"` and you can read them back as `0` and `1`. The bytes sit side by side in memory.

```python
print(bytearray(b"\x01")*5)
```

Here’s the output.

```output
bytearray(b'\x01\x01\x01\x01\x01')
```

We can still index individual values. And as a proper *array*, it supports slice assignment.

```python
ba = bytearray(b"\x01\x01\x01\x01\x01")
ba[0:5:2] = b"\x00" * 3
print(ba)
```

This gives us the following.

```output
bytearray(b'\x00\x01\x00\x01\x00')
```

We’ve set every other element to `b"\x00"`. That’s much faster than looping over the entries and assigning each one separately. Here’s the revised algorithm.

```python
def prime_lt_byte(n: int):
    if n < 2:
        return []

    sieve = bytearray(b"\x01") * (n + 1)
    sieve[:2] = b"\x00\x00"

    for p in range(2, math.isqrt(n) + 1):
        if sieve[p]:
            start = p * p
            sieve[start : n + 1 : p] = b"\x00" * ((n - start) // p + 1)

    return [i for i in range(2, n + 1) if sieve[i]]
```

The newcomer here is `//`. Like `math.isqrt`, it saves us some rounding work. For our positive integers it gives the integer part of the quotient. Here it counts how many places we need to mark in `sieve`. I’ll leave the arithmetic for you to check. But if the bytes are `b"\x00"` and `b"\x01"`, why can we use `sieve[i]` directly in an `if`? Let’s index a `bytearray` and see.

```python
ba = bytearray(b"\x00\x01")
print(ba[0])
print(ba[1])
```

We get `0` and `1`. Now try this.

```python
print("Yes") if True == 1 and False == 0 else print("No")
```

It prints `Yes`. Python is fun, isn’t it? Python’s Boolean type is a subclass of the integer type[^3], and numbers have truth values in a Boolean context. How fast is our new version? Let’s compare.

```python
import time
import math


def bench_prime_less_than(func, n):
    start = time.perf_counter()
    prime_list = func(int(n))
    end = time.perf_counter()
    print(f"num of primes less than {n}: {len(prime_list)}, time consumed: {end-start}")


def prime_lt(n: int):
    sieve = [True] * (n + 1)
    sieve[0] = sieve[1] = False
    for p in range(2, math.isqrt(n) + 1):
        if sieve[p] == True:
            for j in range(p * p, n + 1, p):
                sieve[j] = False
    prime_list = [i for i, is_prime in enumerate(sieve) if is_prime]
    return prime_list


def prime_lt_byte(n: int):
    if n < 2:
        return []

    sieve = bytearray(b"\x01") * (n + 1)
    sieve[:2] = b"\x00\x00"

    for p in range(2, math.isqrt(n) + 1):
        if sieve[p]:
            start = p * p
            sieve[start : n + 1 : p] = b"\x00" * ((n - start) // p + 1)

    return [i for i in range(2, n + 1) if sieve[i]]


big_n = int(1e8)
bench_prime_less_than(prime_lt, big_n)
bench_prime_less_than(prime_lt_byte, big_n)
```

Here’s what I got.

```output
num of primes less than 100000000: 5761455, time consumed: 6.420462900074199
num of primes less than 100000000: 5761455, time consumed: 2.5747377001680434
```

Quite a gain just from changing the data structure we touch most often. What if we change the algorithm itself?

### A Segmented Sieve

You might have noticed that the primes up to $\sqrt{n}$ suffice to identify every composite up to $n$. So far we’ve discovered primes in ascending order and crossed off their multiples across the entire range as we went. Could we find all the primes up to $\sqrt{n}$ first, then use that ready-made list to eliminate composites among the remaining $n-\sqrt{n}$ numbers? That’s the idea behind segmentation.

It’s easy enough to implement with a little help from our existing function.

```python
import math
def prime_lt(n: int):
    sieve = [True] * (n + 1)
    sieve[0] = sieve[1] = False
    for p in range(2, math.isqrt(n) + 1):
        if sieve[p] == True:
            for j in range(p * p, n + 1, p):
                sieve[j] = False
    prime_list = [i for i, is_prime in enumerate(sieve) if is_prime]
    return prime_list


def prime_lt_seg(n: int):

    if n < 2:
        return []

    seg_len = math.isqrt(n)
    base_primes = prime_lt(seg_len)
    prime_list = base_primes.copy()

    low = seg_len
    while low <= n:
        high = min(low + seg_len - 1, n)
        sieve = [True] * (high - low + 1)

        for p in base_primes:
            start = max(p * p, ((low + p - 1) // p) * p)
            for j in range(start, high + 1, p):
                sieve[j - low] = False

        prime_list.extend(
            [prime + low for prime, is_prime in enumerate(sieve) if is_prime]
        )
        low += seg_len

    return prime_list
```

There are two stages. First use our classic sieve, `prime_lt`, to get the primes up to $\sqrt{n}$. Then divide the range $[\sqrt{n}, n]$ into segments of length $\sqrt{n}$. Use the precomputed primes to mark composites in each segment and combine the results. Notice the `extend` method. While `append` adds one object, `extend` adds the individual elements of another list. Python lists can mix types, unlike homogeneous arrays, so watch out. It’s easy to append a whole list as a single element by mistake.

How does this improvement fare? Time for a benchmark.

```python
import time
import math


def bench_prime_less_than(func, n):
    start = time.perf_counter()
    prime_list = func(int(n))
    end = time.perf_counter()
    print(f"num of primes less than {n}: {len(prime_list)}, time consumed: {end-start}")


def prime_lt(n: int):
    sieve = [True] * (n + 1)
    sieve[0] = sieve[1] = False
    for p in range(2, math.isqrt(n) + 1):
        if sieve[p] == True:
            for j in range(p * p, n + 1, p):
                sieve[j] = False
    prime_list = [i for i, is_prime in enumerate(sieve) if is_prime]
    return prime_list


def prime_lt_seg(n: int):

    if n < 2:
        return []

    seg_len = math.isqrt(n)
    base_primes = prime_lt(seg_len)
    prime_list = base_primes.copy()

    low = seg_len
    while low <= n:
        high = min(low + seg_len - 1, n)
        sieve = [True] * (high - low + 1)

        for p in base_primes:
            start = max(p * p, ((low + p - 1) // p) * p)
            for j in range(start, high + 1, p):
                sieve[j - low] = False

        prime_list.extend(
            [prime + low for prime, is_prime in enumerate(sieve) if is_prime]
        )
        low += seg_len

    return prime_list


big_n = int(1e8)
bench_prime_less_than(prime_lt, big_n)
bench_prime_less_than(prime_lt_seg, big_n)
```

(I love collapsible code blocks. I can just paste the whole thing in here, hehe.) Here are the results.

```output
num of primes less than 100000000: 5761455, time consumed: 6.454583399929106
num of primes less than 100000000: 5761455, time consumed: 8.172357000177726
```

Wait… why did it get *slower*?

### Was Segmentation a Good Idea?

Think about what happens during the calculation. The initial sieve up to $\sqrt{n}$ is fast. The trouble comes later. For every segment we read through the small primes again and mark the corresponding entries. We do just as much marking as before, with the added overhead of repeatedly going through the prime list.

A pretty silly thing to do, unless it gives us some special advantage. Such as… parallel computing!

### Processing Segments in Parallel

Did I just make a whole plate of dumplings because I had some vinegar to use up? Anyway, let’s see what parallelism buys us. Since we already have a faster `bytearray` version, we’ll throw that in too. Here’s the parallel segmented sieve.

```python
import math
from concurrent.futures import ProcessPoolExecutor


def prime_lt_byte(n):
    if n < 2:
        return []

    sieve = bytearray(b"\x01") * (n + 1)
    sieve[0:2] = b"\x00\x00"

    for p in range(2, math.isqrt(n) + 1):
        if sieve[p]:
            start = p * p
            count = (n - start) // p + 1
            sieve[start : n + 1 : p] = b"\x00" * count

    return [i for i, is_prime in enumerate(sieve) if is_prime]


def _sieve_segment_byte(args):
    low, high, small_primes = args

    sieve = bytearray(b"\x01") * (high - low + 1)

    for p in small_primes:
        start = max(p * p, ((low + p - 1) // p) * p)

        if start > high:
            continue

        start_idx = start - low
        count = (high - start) // p + 1

        sieve[start_idx::p] = b"\x00" * count

    return [i + low for i, is_prime in enumerate(sieve) if is_prime]


def prime_lt_seg_byte_parallel(n: int, workers: int = 8):
    if n < 2:
        return []

    seg_len = math.isqrt(n)

    small_primes = prime_lt_byte(seg_len)
    prime_list = small_primes.copy()

    low = seg_len + 1
    tasks = []

    while low <= n:
        high = min(low + seg_len - 1, n)

        tasks.append((low, high, small_primes))

        low = high + 1

    with ProcessPoolExecutor(max_workers=workers) as executor:
        for primes in executor.map(_sieve_segment_byte, tasks):
            prime_list.extend(primes)

    return prime_list


if __name__ == "__main__":
    big_n = int(1e8)

    primes = prime_lt_seg_byte_parallel(big_n, workers=8)

    print(len(primes))
```

This one’s a little more involved. We still have the classic sieve, plus a function called `_sieve_segment_byte` that `executor.map` calls as a *worker* for multiprocessing. There’s nothing new inside it. The leading underscore marks it as *nonpublic*. A wildcard import normally leaves it out. It’s just a helper for `prime_lt_seg_byte_parallel`. Bring on the benchmark! The procedure is the same as before, so I’ll show only the comparison.

```python
big_n = int(1e8)
bench_prime_less_than(prime_lt_byte, big_n)
bench_prime_less_than(prime_lt_seg_byte_parallel, big_n)
```

Here are the results.

```output
num of primes less than 100000000: 5761455, time consumed: 2.5913493998814374
num of primes less than 100000000: 5761455, time consumed: 1.8554056999273598
```

Another speedup! Hooray for parallelism! But can we parallelize without segmenting? Would that be faster? I won’t try it here. A straightforward parallel version runs into trouble with the single-writer, multiple-reader principle. We build the list of primes up to $\sqrt{n}$ once, stop writing, and let every process read it. A *direct* parallel implementation could have concurrent reads and writes to the same data, with plenty of scope for mistakes.

Could we use the same method to find the primes up to $\sqrt{n}$ in the first place? Of course. Whether it’s worth it is another question. To sieve up to $10^{16}$, we might well want a parallel segmented sieve for the initial range up to $\sqrt{10^{16}} = 10^{8}$. But if our goal is $10^{8}$, spawning processes just to handle $\sqrt{10^8} = 10000$ is overkill. The classic method, even trial division, can handle numbers that small in no time.

Still, it’s multiprocessing that makes this version shine. Without the extra hardware, segmentation alone seems to hurt performance here. Can we improve the algorithm itself? You bet! Meet the 2-wheel.

### The 2-Wheel Sieve

The idea is almost embarrassingly simple. Every positive multiple of $2$ other than $2$ itself is composite. Why store all the natural numbers in memory and then laboriously cross out the even ones? Let’s leave out every even number except $2$ from the start.

Here’s the implementation.

```python
def prime_lt_byte_2wheel(n: int):
    if n < 2:
        return []

    size = (n + 1) // 2
    sieve = bytearray(b"\x01") * size
    sieve[:1] = b"\x00"

    for i in range(1, math.isqrt(n) // 2 + 1):
        if sieve[i]:
            p = 2 * i + 1
            start = 2 * i * i + 2 * i
            count = (size - 1 - start) // p + 1
            sieve[start:size:p] = b"\x00" * count

    return [2] + [2 * i + 1 for i in range(1, size) if sieve[i]]
```

The idea is easy. The fiddly bit is the indexing. Once we drop even numbers we need a mapping between indices and values anyway, so there’s no need for the first value to be `0`. Let the first index of our `bytearray` (`0`) stand for `1`, the second (`1`) for `3`, and so on. That gives us `p = 2 * i + 1`, where `p` is the number under consideration and `i` is the zero-based index.

To hold all the odd numbers up to `n` we need `(n + 1) // 2` entries. For even `n`, adding one before floor division by `2` gives the same result as `n // 2`. For odd `n`, adding one gives the next even number, and halving that counts the odds correctly. Call this length `size` and allocate our sieve. Mark the first entry `0` by hand so we can start at `i = 1`.

Now for the tricky part. Which indices do we visit, test, and mark? Our old loop stopped just short of `math.isqrt(n) + 1` to include `math.isqrt(n)` in case it was prime. Since we keep only odd numbers, divide by `2`. Add `1` to the upper bound again so we include the index `math.isqrt(n) // 2`.

Next we need the slice parameters. For convenience set `p = 2 * i + 1`. Our old sieve started marking at $p^2$, or `p * p`. Now we need the *index* corresponding to `p * p`.

$\frac{(2i + 1)^2 - 1}{2} = 2 i^2 + 2i,$

That gives us `start = 2 * i * i + 2 * i`. The slice runs to the end of the sieve, so `size` supplies the stop value. How many entries do we need to mark? First look at the gap between consecutive indices to cross off.

We used to start at `p * p` and keep adding `p` to get successive multiples. But adding an odd `p` once lands us on an even number we’ve removed. We have to add it twice to get back into the sieve, a step of `2 * p`. As luck would have it, one index step represents a change of `2` in value. So adding `2 * p` to the value means adding `p` to the index! After all that we’re still stepping by `p`, which is why I kept that variable handy. The slice is `sieve[start:size:p]`. How many entries does it contain?

Consider the increasing sequence $s, s+p, s+2p, \dots, s+mp, l, s+(m+1)p$. How many terms come before the upper bound $l$ in this example? Count them and you get $m+1$, or $\frac{s + mp - s}{p} + 1$. In terms of $l$ and $s$, using $\lfloor \rfloor$ for the floor function, we get $\lfloor\frac{l - s}{p}\rfloor + 1$. In Python that’s `(size - 1 - start) // p + 1`. Why `size - 1`? Because that’s the last index of an array of length `size`.

Finally, turn the surviving indices into primes. Two things change. Prepend `[2]` by hand because we left out all the evens, and convert indices back to actual primes in the expression at the front of the list comprehension. The condition stays the same. We still want the positions marked true, i.e. the value `1` stored as `b"\x01"`.

Enough talk. How fast is it? Let’s count the primes up to $10^8$ again.

```python
big_n = int(1e8)
bench_prime_less_than(prime_lt_byte_2wheel, big_n)
bench_prime_less_than(prime_lt_seg_byte_parallel, big_n)
```

Here’s the result.

```output
num of primes less than 100000000: 5761455, time consumed: 1.4086269000545144
num of primes less than 100000000: 5761455, time consumed: 1.6918540999758989
```

See what I mean about a good algorithm beating parallelism? A landslide! But change the limit to $10^9$ and the tables turn.

```output
num of primes less than 1000000000: 50847534, time consumed: 14.793046300066635
num of primes less than 1000000000: 50847534, time consumed: 9.964562800014392
```

Okay, I was wrong… Forgive me. Still, surely combining the best of both worlds will give us something even better!

### Everything in the Pot

Let’s serve up the whole concoction.

```python

import math
from concurrent.futures import ProcessPoolExecutor


def prime_lt_byte_2wheel(n: int):
    if n < 2:
        return []

    size = (n + 1) // 2
    sieve = bytearray(b"\x01") * size
    sieve[0] = 0

    for i in range(1, math.isqrt(n) // 2 + 1):
        if sieve[i]:
            p = 2 * i + 1
            start = 2 * i * i + 2 * i
            if start >= size:
                break
            count = (size - 1 - start) // p + 1
            sieve[start:size:p] = b"\x00" * count

    return [2] + [2 * i + 1 for i in range(1, size) if sieve[i]]


def _sieve_segment_byte_2wheel(args):
    low, high, small_primes = args

    low_odd = low if low % 2 else low + 1

    if low_odd > high:
        return []

    size = (high - low_odd) // 2 + 1
    sieve = bytearray(b"\x01") * size

    for p in small_primes:
        if p == 2:
            continue
        if p * p > high:
            break

        start = max(p * p, ((low_odd + p - 1) // p) * p)

        if start % 2 == 0:
            start += p
        if start > high:
            continue

        start_idx = (start - low_odd) // 2
        count = (size - 1 - start_idx) // p + 1
        sieve[start_idx:size:p] = b"\x00" * count

    return [low_odd + 2 * i for i, is_prime in enumerate(sieve) if is_prime]


def prime_lt_seg_byte_2wheel_parallel(n: int, workers: int = 8):
    if n < 2:
        return []

    seg_len = math.isqrt(n)
    small_primes = prime_lt_byte_2wheel(seg_len)

    prime_list = small_primes.copy()

    low = seg_len + 1

    tasks = []

    while low <= n:
        high = min(low + seg_len - 1, n)

        tasks.append((low, high, small_primes))

        low = high + 1

    with ProcessPoolExecutor(max_workers=workers) as executor:

        for primes in executor.map(_sieve_segment_byte_2wheel, tasks):
            prime_list.extend(primes)

    return prime_list
```

One detail worth noting in the new `prime_lt_byte_2wheel` is the early exit, `if start >= size: break`. It saves a little unnecessary work, though probably not much. Let’s compare the two parallel algorithms at $10^9$.

```python
big_n = int(1e9)
bench_prime_less_than(prime_lt_seg_byte_parallel, big_n)
bench_prime_less_than(prime_lt_seg_byte_2wheel_parallel, big_n)
```

Here’s what we get.

```output
num of primes less than 1000000000: 50847534, time consumed: 9.495299000060186
num of primes less than 1000000000: 50847534, time consumed: 9.037478000158444
```

A dead heat, really…? I think we’ve taken this algorithm about as far as I want to go. The next improvements would take more work and lead us away from the point of this post.

What *was* the point of this post again?

## Oh Right, We Had a Problem to Solve

Our toolkit is more than a match for Project Euler problem 7 by now. But look, problem 10 involves primes too!

> [!QUESTION] 10
>
> The sum of the primes below $10$ is $2+3+5+7 = 17$.
>
> Find the sum of all the primes below two million.

(Why do these questions always start with a throwaway line?) This one is perfect for a sieve. With the tools we have now, it’s a breeze.

```python
print(prime_lt_seg_byte_2wheel_parallel(2*10**6).sum())
```

Just 0.2 seconds to get `142913828922`, which is indeed correct. Our tools are overkill for problems like this, though we might still struggle at much larger scales. Two recurring ideas in prime sieves are eliminating composites in advance and processing segments in parallel. The parallel part is fairly straightforward. The hard part is keeping track of which number each index represents after we drop some composites. A *30-wheel*, for example, adds $3$ and $5$ to the wheel. That cuts the fraction of candidates from 50% with a 2-wheel to a little over a quarter, but makes the mapping much messier. I’ll stop here. Good enough is good enough.

## Afterword

As I said at the start, this post was due about this time last year. I kept putting it off, forgot all about it, then finally remembered and chipped away at it. A little embarrassing, really. (I definitely wasn’t rushing to squeeze in another post before the blog’s birthday.) Seeing such an ancient algorithm still doing so much work gives me a healthy respect for the ingenuity of the ancients. And who knew one algorithm could have so many variations? The 2-wheel in particular amazed me, both for the speedup from such a simple idea and for the gymnastics needed to map the indices. I’ve uploaded the code as a Jupyter notebook and a Python script. Download [primes.ipynb](/attachments/Sieve_Method/primes.ipynb) and [multi_process_prime.py](/attachments/Sieve_Method/multi_process_prime.py) to follow along. Because of Jupyter’s limitations with multiprocessing, run that part separately or import it as a module.

Finding primes has uses far beyond solving puzzles. The best-known examples are probably in cryptography, from encryption algorithms to protocols that secure communications. These applications draw on the many remarkable properties of primes in number theory. We’ve barely scratched the surface. For more, try two posts by my friend OneIs2Much, [A Birthday Special with a Helping of Algorithms](https://oneis2much.github.io/2026/06/30/segment-tree-and-euler-function/) and [DLC — Number Theory, Baby, Why Are You So Hard to Learn?!](https://oneis2much.github.io/2026/08/28/explorations%E2%80%91in%E2%80%91number%E2%80%91theory/). His two posts go together too, hahaha.

I’d planned another mysterious math post, perhaps the next installment of our linear algebra series. Looking at the calendar, I doubt I’ll finish before the 22nd. Maybe I can still make a little progress? It feels wrong to start a series and leave it hanging. More importantly, stay tuned for my second anniversary retrospective! Thanks in advance for reading, hehe.

As always, may you be happy and healthy, and may work go smoothly! Watch out for those autumn chills~


[^1]: Chapter 2 of the People’s Education Press primary school mathematics textbook, grade five, second semester, 2022 edition (ISBN 978-7-107-37173-8). [Read online](https://book.pep.com.cn/1221001502141/mobile/index.html)
[^2]: My CPU is an Intel(R) Core(TM) i9-14900K, which I’d say is a pretty capable consumer processor.
[^3]: [... In addition, Booleans are a subtype of integers.](https://docs.python.org/3.12/library/stdtypes.html#numeric-types-int-float-complex)